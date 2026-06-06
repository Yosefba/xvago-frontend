'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useChatList } from '@/contexts/ChatListContext'
import { useChatThread } from '@/contexts/ChatThreadContext'
import { RunStatusResponse, StreamStartError, chatApi } from '@/lib/api/chat'
import { ChatRunSseEvent } from '@/lib/api/utils'
import { Message, MessageStatus, RunTimelineItem } from '@/types/chat'
import {
  applyRunItemDelta,
  buildAssistantTextContent,
  mergeRunItem,
  sortRunItems,
} from '@/lib/chat/runTimeline'
import { classifyRunAdmissionConflict } from '@/lib/chat/runAdmission'
import { recoverRunReplay } from '@/lib/chat/runRecovery'

export type ChatRunStatus =
  | 'idle'
  | 'starting'
  | 'running'
  | 'cancel_requested'
  | 'cancelled'
  | 'completed'
  | 'failed'

type ChatInputKind = 'text' | 'voice' | null

interface ChatRunState {
  runId: string | null
  assistantMessageId: string | null
  status: ChatRunStatus
  lastError: string | null
  inputKind: ChatInputKind
}

interface ExecuteRunStreamOptions {
  chatId: string
  clientRequestId: string
  inputKind: Exclude<ChatInputKind, null>
  mode: 'new' | 'resume'
  streamKind: 'text' | 'voice'
  content?: string
  audioFile?: File
  resumeFromMessageId?: string
  assistantMessageId?: string | null
  userMessageId?: string | null
}

interface ChatRunContextProps extends ChatRunState {
  isBusy: boolean
  canCancel: boolean
  sendText: (chatId: string, content: string) => Promise<void>
  sendVoice: (chatId: string, audioFile: File) => Promise<void>
  cancelActiveRun: () => Promise<void>
  resumeFromMessage: (messageId?: string) => Promise<void>
  retryFromMessage: (messageId: string) => Promise<void>
  canResumeMessage: (messageId: string) => boolean
  canRetryMessage: (messageId: string) => boolean
  pollActiveRun: () => Promise<void>
}

const ChatRunContext = createContext<ChatRunContextProps | undefined>(undefined)

const DEFAULT_RUN_STATE: ChatRunState = {
  runId: null,
  assistantMessageId: null,
  status: 'idle',
  lastError: null,
  inputKind: null,
}

const CANCEL_DEBOUNCE_MS = 1200
const POLL_THROTTLE_MS = 700
const RUN_RECOVERY_KEY = 'xvago.chatRunRecovery.v1'
const USE_WORKER_TEXT_RUNS = process.env.NEXT_PUBLIC_CHAT_RUN_WORKER_ENABLED === 'true'

interface RunRecoveryState {
  chatId: string
  runId: string
  assistantMessageId: string | null
  inputKind: Exclude<ChatInputKind, null>
  lastEventId: string | null
}

const readRunRecovery = (): RunRecoveryState | null => {
  if (typeof window === 'undefined') return null
  try {
    const value = JSON.parse(sessionStorage.getItem(RUN_RECOVERY_KEY) ?? 'null')
    if (!value || typeof value !== 'object') return null
    if (typeof value.chatId !== 'string' || typeof value.runId !== 'string') return null
    return {
      chatId: value.chatId,
      runId: value.runId,
      assistantMessageId:
        typeof value.assistantMessageId === 'string' ? value.assistantMessageId : null,
      inputKind: value.inputKind === 'voice' ? 'voice' : 'text',
      lastEventId: typeof value.lastEventId === 'string' ? value.lastEventId : null,
    }
  } catch {
    return null
  }
}

const writeRunRecovery = (value: RunRecoveryState): void => {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(RUN_RECOVERY_KEY, JSON.stringify(value))
}

const clearRunRecovery = (runId?: string): void => {
  if (typeof window === 'undefined') return
  const current = readRunRecovery()
  if (!runId || current?.runId === runId) sessionStorage.removeItem(RUN_RECOVERY_KEY)
}

const isTerminalStatus = (status: ChatRunStatus): boolean =>
  status === 'cancelled' || status === 'completed' || status === 'failed' || status === 'idle'

const toErrorMessage = (error: unknown, fallback = 'Run failed'): string => {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}

const findRetryContent = (messages: Message[], assistantMessageId: string): string | null => {
  const targetIndex = messages.findIndex(msg => msg.id === assistantMessageId)
  if (targetIndex < 0) return null

  for (let i = targetIndex - 1; i >= 0; i -= 1) {
    const candidate = messages[i]
    if (candidate.role !== 'user') continue
    if (typeof candidate.content !== 'string') continue

    const text = candidate.content.trim()
    if (text.length > 0) {
      return text
    }
  }

  return null
}

export const ChatRunProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { chatId, setChats } = useChatList()
  const {
    messages,
    appendMessages,
    patchMessage,
    setMessagesForChat,
    markChatAsFresh,
    markChatAsNotFresh,
  } = useChatThread()

  const [runStateByChat, setRunStateByChat] = useState<Record<string, ChatRunState>>({})
  const runStateByChatRef = useRef<Record<string, ChatRunState>>({})
  const messagesRef = useRef<Message[]>(messages)
  const knownMessageIdsByChatRef = useRef<Record<string, Set<string>>>({})
  const runItemBuffersRef = useRef<Record<string, Record<string, RunTimelineItem[]>>>({})
  const runItemFrameHandlesRef = useRef<Record<string, number>>({})
  const streamControllersRef = useRef<Record<string, AbortController>>({})
  const cancelDebounceUntilRef = useRef<Record<string, number>>({})
  const lastPollAtRef = useRef<Record<string, number>>({})

  const currentRunState = chatId ? (runStateByChat[chatId] ?? DEFAULT_RUN_STATE) : DEFAULT_RUN_STATE
  const currentRunId = currentRunState.runId
  const currentRunStatus = currentRunState.status

  useEffect(() => {
    runStateByChatRef.current = runStateByChat
  }, [runStateByChat])

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    if (!chatId) return
    knownMessageIdsByChatRef.current[chatId] = new Set(messages.map(msg => msg.id))
  }, [chatId, messages])

  useEffect(() => {
    const streamControllers = streamControllersRef
    const runItemFrameHandles = runItemFrameHandlesRef

    return () => {
      for (const controller of Object.values(streamControllers.current)) {
        controller.abort()
      }
      for (const frameHandle of Object.values(runItemFrameHandles.current)) {
        cancelAnimationFrame(frameHandle)
      }
    }
  }, [])

  const setRunStateForChat = useCallback(
    (
      targetChatId: string,
      updater: Partial<ChatRunState> | ((prev: ChatRunState) => ChatRunState)
    ) => {
      setRunStateByChat(prev => {
        const previous = prev[targetChatId] ?? DEFAULT_RUN_STATE
        const nextState =
          typeof updater === 'function' ? updater(previous) : { ...previous, ...updater }
        return {
          ...prev,
          [targetChatId]: nextState,
        }
      })
    },
    []
  )

  const getRunStateForChat = useCallback((targetChatId: string): ChatRunState => {
    return runStateByChatRef.current[targetChatId] ?? DEFAULT_RUN_STATE
  }, [])

  const rememberMessageId = useCallback((targetChatId: string, messageId: string) => {
    if (!knownMessageIdsByChatRef.current[targetChatId]) {
      knownMessageIdsByChatRef.current[targetChatId] = new Set()
    }
    knownMessageIdsByChatRef.current[targetChatId].add(messageId)
  }, [])

  const hasMessageId = useCallback((targetChatId: string, messageId: string): boolean => {
    return knownMessageIdsByChatRef.current[targetChatId]?.has(messageId) ?? false
  }, [])

  const touchChatRecency = useCallback(
    (targetChatId: string, options?: Partial<Pick<ChatRunState, 'status'>>) => {
      const now = new Date().toISOString()
      setChats(prev =>
        prev.map(chat =>
          chat.id === targetChatId
            ? {
                ...chat,
                lastActivityAt: now,
                isResumable:
                  options?.status === 'cancelled'
                    ? true
                    : options?.status === 'completed'
                      ? false
                      : chat.isResumable,
                hasIncompleteMessage:
                  options?.status === 'cancelled'
                    ? true
                    : options?.status === 'completed'
                      ? false
                      : chat.hasIncompleteMessage,
              }
            : chat
        )
      )
    },
    [setChats]
  )

  const getBufferedRunItems = useCallback(
    (targetChatId: string, assistantMessageId: string): RunTimelineItem[] => {
      const buffered = runItemBuffersRef.current[targetChatId]?.[assistantMessageId]
      if (buffered) return buffered

      const currentMessage = messagesRef.current.find(msg => msg.id === assistantMessageId)
      return currentMessage?.items ?? []
    },
    []
  )

  const commitAssistantRunItems = useCallback(
    (assistantMessageId: string, items: RunTimelineItem[], runId: string) => {
      patchMessage(assistantMessageId, {
        runId,
        items,
        content: buildAssistantTextContent(items),
        streamStatus: undefined,
      })
    },
    [patchMessage]
  )

  const cancelRunItemFrame = useCallback((targetChatId: string, assistantMessageId: string) => {
    const frameKey = `${targetChatId}:${assistantMessageId}`
    const frameHandle = runItemFrameHandlesRef.current[frameKey]
    if (frameHandle === undefined) return
    cancelAnimationFrame(frameHandle)
    delete runItemFrameHandlesRef.current[frameKey]
  }, [])

  const patchAssistantRunItems = useCallback(
    (
      targetChatId: string,
      assistantMessageId: string,
      items: RunTimelineItem[],
      runId: string,
      deferToAnimationFrame = false
    ) => {
      if (!runItemBuffersRef.current[targetChatId]) {
        runItemBuffersRef.current[targetChatId] = {}
      }

      const sortedItems = sortRunItems(items)
      runItemBuffersRef.current[targetChatId][assistantMessageId] = sortedItems

      if (!deferToAnimationFrame) {
        cancelRunItemFrame(targetChatId, assistantMessageId)
        commitAssistantRunItems(assistantMessageId, sortedItems, runId)
        return
      }

      const frameKey = `${targetChatId}:${assistantMessageId}`
      if (runItemFrameHandlesRef.current[frameKey] !== undefined) return

      runItemFrameHandlesRef.current[frameKey] = requestAnimationFrame(() => {
        delete runItemFrameHandlesRef.current[frameKey]
        const latestItems = runItemBuffersRef.current[targetChatId]?.[assistantMessageId]
        if (!latestItems) return
        commitAssistantRunItems(assistantMessageId, latestItems, runId)
      })
    },
    [cancelRunItemFrame, commitAssistantRunItems]
  )

  const upsertAssistantRunItem = useCallback(
    (targetChatId: string, assistantMessageId: string, item: RunTimelineItem) => {
      const currentItems = getBufferedRunItems(targetChatId, assistantMessageId)
      patchAssistantRunItems(
        targetChatId,
        assistantMessageId,
        mergeRunItem(currentItems, item),
        item.runId
      )
    },
    [getBufferedRunItems, patchAssistantRunItems]
  )

  const refreshHistoryForChat = useCallback(
    async (targetChatId: string, reason: string) => {
      try {
        const history = await chatApi.getHistory(targetChatId)
        const sorted = [...history].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
        setMessagesForChat(targetChatId, sorted)
        knownMessageIdsByChatRef.current[targetChatId] = new Set(sorted.map(msg => msg.id))
      } catch (error) {
        console.error('[chat-run] Failed to refresh history after', reason, error)
      }
    },
    [setMessagesForChat]
  )

  const patchAssistantStatus = useCallback(
    (
      assistantMessageId: string | null,
      status: MessageStatus,
      streamStatus?: Message['streamStatus']
    ) => {
      if (!assistantMessageId) return
      patchMessage(assistantMessageId, {
        status,
        streamStatus,
      })
    },
    [patchMessage]
  )

  const applyTerminalState = useCallback(
    (
      targetChatId: string,
      status: Extract<ChatRunStatus, 'completed' | 'cancelled' | 'failed'>,
      payload?: {
        runId?: string | null
        assistantMessageId?: string | null
        errorMessage?: string | null
        resumable?: boolean
      }
    ) => {
      const assistantMessageId =
        payload?.assistantMessageId ?? getRunStateForChat(targetChatId).assistantMessageId

      if (status === 'completed') {
        patchAssistantStatus(assistantMessageId, MessageStatus.COMPLETED, undefined)
        if (assistantMessageId) patchMessage(assistantMessageId, { runStatus: 'COMPLETED' })
      } else if (status === 'cancelled') {
        patchAssistantStatus(assistantMessageId, MessageStatus.INCOMPLETE, undefined)
        if (assistantMessageId) patchMessage(assistantMessageId, { runStatus: 'CANCELLED' })
      } else if (status === 'failed') {
        patchAssistantStatus(assistantMessageId, MessageStatus.ERROR, undefined)
        if (assistantMessageId) patchMessage(assistantMessageId, { runStatus: 'FAILED' })
      }

      setRunStateForChat(targetChatId, prev => ({
        ...prev,
        runId: payload?.runId ?? prev.runId,
        assistantMessageId: assistantMessageId ?? prev.assistantMessageId,
        status,
        lastError: payload?.errorMessage ?? (status === 'failed' ? 'Run failed' : null),
      }))

      touchChatRecency(targetChatId, { status })
      markChatAsNotFresh(targetChatId)
      if (assistantMessageId) {
        const latestItems = runItemBuffersRef.current[targetChatId]?.[assistantMessageId]
        if (latestItems) {
          cancelRunItemFrame(targetChatId, assistantMessageId)
          commitAssistantRunItems(
            assistantMessageId,
            latestItems,
            payload?.runId ?? getRunStateForChat(targetChatId).runId ?? ''
          )
        }
      }
      delete runItemBuffersRef.current[targetChatId]

      setChats(prev =>
        prev.map(chat =>
          chat.id === targetChatId
            ? {
                ...chat,
                isResumable: status === 'cancelled' ? (payload?.resumable ?? true) : false,
                hasIncompleteMessage: status === 'cancelled',
              }
            : chat
        )
      )
      if (payload?.runId) clearRunRecovery(payload.runId)
    },
    [
      getRunStateForChat,
      cancelRunItemFrame,
      commitAssistantRunItems,
      markChatAsNotFresh,
      patchAssistantStatus,
      patchMessage,
      setChats,
      setRunStateForChat,
      touchChatRecency,
    ]
  )

  const applyPolledRunStatus = useCallback(
    async (targetChatId: string, runStatus: RunStatusResponse) => {
      const rawStatus = runStatus.status.toUpperCase()
      const assistantMessageId =
        runStatus.assistantMessageId ?? getRunStateForChat(targetChatId).assistantMessageId

      if (rawStatus === 'RUNNING' || rawStatus === 'STARTING') {
        setRunStateForChat(targetChatId, prev => ({
          ...prev,
          runId: runStatus.runId || prev.runId,
          assistantMessageId: assistantMessageId ?? prev.assistantMessageId,
          status: rawStatus === 'STARTING' ? 'starting' : 'running',
        }))
        return
      }

      if (rawStatus === 'CANCEL_REQUESTED') {
        setRunStateForChat(targetChatId, prev => ({
          ...prev,
          runId: runStatus.runId || prev.runId,
          assistantMessageId: assistantMessageId ?? prev.assistantMessageId,
          status: 'cancel_requested',
        }))
        return
      }

      if (rawStatus === 'CANCELLED') {
        applyTerminalState(targetChatId, 'cancelled', {
          runId: runStatus.runId,
          assistantMessageId,
          resumable: runStatus.resumable,
        })
        return
      }

      if (rawStatus === 'COMPLETED') {
        applyTerminalState(targetChatId, 'completed', {
          runId: runStatus.runId,
          assistantMessageId,
        })
        return
      }

      if (rawStatus === 'FAILED') {
        applyTerminalState(targetChatId, 'failed', {
          runId: runStatus.runId,
          assistantMessageId,
          errorMessage: 'Run failed',
        })
        return
      }

      console.warn('[chat-run] Unknown polled run status', runStatus.status)
      await refreshHistoryForChat(targetChatId, 'unknown-polled-status')
      applyTerminalState(targetChatId, 'failed', {
        runId: runStatus.runId,
        assistantMessageId,
        errorMessage: `Unknown run status: ${runStatus.status}`,
      })
    },
    [applyTerminalState, getRunStateForChat, refreshHistoryForChat, setRunStateForChat]
  )

  const pollRunById = useCallback(
    async (targetChatId: string, runId: string, force = false) => {
      const now = Date.now()
      const lastPollAt = lastPollAtRef.current[runId] ?? 0
      if (!force && now - lastPollAt < POLL_THROTTLE_MS) return
      lastPollAtRef.current[runId] = now

      try {
        const runStatus = await chatApi.getRunStatus(runId)
        await applyPolledRunStatus(targetChatId, runStatus)
      } catch (error) {
        console.error('[chat-run] Failed to poll active run', error)
      }
    },
    [applyPolledRunStatus]
  )

  const handleRunEvent = useCallback(
    async (
      targetChatId: string,
      event: ChatRunSseEvent,
      mutableRefs: {
        assistantMessageId: { value: string | null }
        terminalEventSeen: { value: boolean }
      },
      userMessageId?: string | null
    ) => {
      const { assistantMessageId, terminalEventSeen } = mutableRefs

      switch (event.type) {
        case 'run.started':
        case 'run.resumed': {
          const nextAssistantId = event.data.assistantMessageId
          const previousAssistantId = assistantMessageId.value
          assistantMessageId.value = nextAssistantId

          if (previousAssistantId && previousAssistantId !== nextAssistantId) {
            patchMessage(previousAssistantId, { id: nextAssistantId, runId: event.data.runId })
            rememberMessageId(targetChatId, nextAssistantId)
          } else if (!hasMessageId(targetChatId, nextAssistantId)) {
            appendMessages([
              {
                id: nextAssistantId,
                chatId: targetChatId,
                role: 'assistant',
                content: '',
                createdAt: new Date().toISOString(),
                status: MessageStatus.STREAMING,
                runId: event.data.runId,
                runStatus: 'RUNNING',
                items: [],
              },
            ])
            rememberMessageId(targetChatId, nextAssistantId)
          } else {
            patchMessage(nextAssistantId, {
              runId: event.data.runId,
              runStatus: 'RUNNING',
              status: MessageStatus.STREAMING,
            })
          }

          setRunStateForChat(targetChatId, prev => ({
            ...prev,
            runId: event.data.runId,
            assistantMessageId: nextAssistantId,
            status: 'running',
            lastError: null,
          }))
          return
        }
        case 'input.transcribed': {
          const targetUserMessageId = userMessageId ?? event.data.messageId
          patchMessage(targetUserMessageId, {
            content: event.data.text,
            status: MessageStatus.COMPLETED,
            streamStatus: undefined,
          })
          rememberMessageId(targetChatId, targetUserMessageId)
          return
        }
        case 'run.item.created': {
          const targetAssistantId =
            assistantMessageId.value ?? getRunStateForChat(targetChatId).assistantMessageId
          if (!targetAssistantId) return

          upsertAssistantRunItem(targetChatId, targetAssistantId, event.data.item)
          return
        }
        case 'run.item.delta': {
          const targetAssistantId =
            assistantMessageId.value ?? getRunStateForChat(targetChatId).assistantMessageId
          if (!targetAssistantId) return

          const currentItems = getBufferedRunItems(targetChatId, targetAssistantId)
          const nextItems = applyRunItemDelta(currentItems, event.data)
          if (!nextItems) {
            console.warn(
              '[chat-run] Ignoring delta for unknown run item',
              JSON.stringify({
                chatId: targetChatId,
                runId: event.data.runId,
                itemId: event.data.itemId,
              })
            )
            return
          }

          patchAssistantRunItems(targetChatId, targetAssistantId, nextItems, event.data.runId, true)
          return
        }
        case 'run.item.completed': {
          const targetAssistantId =
            assistantMessageId.value ?? getRunStateForChat(targetChatId).assistantMessageId
          if (!targetAssistantId) return

          upsertAssistantRunItem(targetChatId, targetAssistantId, event.data.item)
          return
        }
        case 'message.assistant.checkpoint': {
          const itemBufferedLength = buildAssistantTextContent(
            getBufferedRunItems(targetChatId, event.data.messageId)
          ).length

          if (itemBufferedLength < event.data.length) {
            console.warn(
              '[chat-run] Assistant checkpoint length anomaly',
              JSON.stringify({
                chatId: targetChatId,
                messageId: event.data.messageId,
                expectedLength: event.data.length,
                bufferedLength: itemBufferedLength,
              })
            )
            await refreshHistoryForChat(targetChatId, 'checkpoint-anomaly')
          }
          return
        }
        case 'chat.title.updated': {
          setChats(prev =>
            prev.map(chat =>
              chat.id === event.data.chatId ? { ...chat, title: event.data.title } : chat
            )
          )
          return
        }
        case 'run.completed': {
          terminalEventSeen.value = true
          assistantMessageId.value = event.data.assistantMessageId
          applyTerminalState(targetChatId, 'completed', {
            runId: event.data.runId,
            assistantMessageId: event.data.assistantMessageId,
          })
          return
        }
        case 'run.cancelled': {
          terminalEventSeen.value = true
          assistantMessageId.value = event.data.assistantMessageId
          applyTerminalState(targetChatId, 'cancelled', {
            runId: event.data.runId,
            assistantMessageId: event.data.assistantMessageId,
            resumable: event.data.resumable,
          })
          return
        }
        case 'run.failed': {
          terminalEventSeen.value = true
          applyTerminalState(targetChatId, 'failed', {
            runId: event.data.runId,
            assistantMessageId: assistantMessageId.value,
            errorMessage: event.data.message,
          })
          return
        }
      }
    },
    [
      appendMessages,
      applyTerminalState,
      getBufferedRunItems,
      getRunStateForChat,
      hasMessageId,
      patchAssistantRunItems,
      patchMessage,
      refreshHistoryForChat,
      rememberMessageId,
      setChats,
      setRunStateForChat,
      upsertAssistantRunItem,
    ]
  )

  const reconnectRunStream = useCallback(
    async (params: {
      chatId: string
      runId: string
      inputKind: Exclude<ChatInputKind, null>
      assistantMessageId: { value: string | null }
      terminalEventSeen: { value: boolean }
      lastEventId: { value: string | null }
      signal: AbortSignal
    }): Promise<void> => {
      await recoverRunReplay<ChatRunSseEvent, RunStatusResponse>({
        initialLastEventId: params.lastEventId.value,
        signal: params.signal,
        stream: (lastEventId, onEvent, signal) =>
          chatApi.streamRunEvents(params.runId, lastEventId, onEvent, signal),
        applyEvent: async event => {
          await handleRunEvent(params.chatId, event, {
            assistantMessageId: params.assistantMessageId,
            terminalEventSeen: params.terminalEventSeen,
          })
          return params.terminalEventSeen.value
        },
        refreshHistory: reason => refreshHistoryForChat(params.chatId, reason),
        getStatus: () => chatApi.getRunStatus(params.runId),
        applyStatus: status => applyPolledRunStatus(params.chatId, status),
        isStatusActive: status =>
          ['RUNNING', 'STARTING', 'CANCEL_REQUESTED'].includes(status.status.toUpperCase()),
        getCheckpointEventId: status => status.replayCheckpointEventId,
        isReplayUnavailable: error => error instanceof StreamStartError && error.status === 409,
        onCursor: eventId => {
          params.lastEventId.value = eventId
          if (!params.terminalEventSeen.value) {
            writeRunRecovery({
              chatId: params.chatId,
              runId: params.runId,
              assistantMessageId: params.assistantMessageId.value,
              inputKind: params.inputKind,
              lastEventId: eventId,
            })
          }
        },
        onTerminal: () => clearRunRecovery(params.runId),
        log: (message, error) => console.warn(`[chat-run] ${message}`, error),
      })
    },
    [applyPolledRunStatus, handleRunEvent, refreshHistoryForChat]
  )

  const executeRunStream = useCallback(
    async (options: ExecuteRunStreamOptions): Promise<void> => {
      const {
        chatId: targetChatId,
        clientRequestId,
        inputKind,
        mode,
        streamKind,
        content,
        audioFile,
        resumeFromMessageId,
        assistantMessageId: initialAssistantMessageId,
        userMessageId,
      } = options

      if (!targetChatId) return
      const currentRunStateForChat = getRunStateForChat(targetChatId)
      if (!isTerminalStatus(currentRunStateForChat.status)) {
        return
      }

      markChatAsFresh(targetChatId)
      setRunStateForChat(targetChatId, prev => ({
        ...prev,
        runId: null,
        status: 'starting',
        inputKind,
        lastError: null,
        assistantMessageId: initialAssistantMessageId ?? prev.assistantMessageId,
      }))

      const assistantMessageIdRef = { value: initialAssistantMessageId ?? null }
      const terminalEventSeenRef = { value: false }
      const runIdRef = { value: null as string | null }
      const lastEventIdRef = { value: null as string | null }

      const abortController = new AbortController()
      streamControllersRef.current[targetChatId] = abortController

      try {
        if (streamKind === 'text') {
          const request = {
              clientRequestId,
              mode,
              content,
              resumeFromMessageId,
            }
          if (USE_WORKER_TEXT_RUNS) {
            const admission = await chatApi.admitTextRun(
              targetChatId,
              request,
              abortController.signal
            )
            runIdRef.value = admission.runId
            assistantMessageIdRef.value =
              admission.assistantMessageId ?? assistantMessageIdRef.value
            setRunStateForChat(targetChatId, prev => ({
              ...prev,
              runId: admission.runId,
              status:
                admission.status.toUpperCase() === 'STARTING' ? 'starting' : 'running',
              assistantMessageId:
                admission.assistantMessageId ?? prev.assistantMessageId,
            }))
            writeRunRecovery({
              chatId: targetChatId,
              runId: admission.runId,
              assistantMessageId: assistantMessageIdRef.value,
              inputKind,
              lastEventId: null,
            })
            await refreshHistoryForChat(targetChatId, 'worker-run-admitted')
            await reconnectRunStream({
              chatId: targetChatId,
              runId: admission.runId,
              inputKind,
              assistantMessageId: assistantMessageIdRef,
              terminalEventSeen: terminalEventSeenRef,
              lastEventId: lastEventIdRef,
              signal: abortController.signal,
            })
          } else {
            await chatApi.streamTextRun(
              targetChatId,
              request,
              async (event, eventId) => {
              const eventRunId = 'runId' in event.data ? event.data.runId : runIdRef.value
              if (eventRunId) runIdRef.value = eventRunId
              await handleRunEvent(
                targetChatId,
                event,
                {
                  assistantMessageId: assistantMessageIdRef,
                  terminalEventSeen: terminalEventSeenRef,
                },
                userMessageId
              )
              if (eventId) lastEventIdRef.value = eventId
              if (eventRunId && !terminalEventSeenRef.value) {
                writeRunRecovery({
                  chatId: targetChatId,
                  runId: eventRunId,
                  assistantMessageId: assistantMessageIdRef.value,
                  inputKind,
                  lastEventId: lastEventIdRef.value,
                })
              }
              },
              abortController.signal
            )
          }
        } else {
          await chatApi.streamVoiceRun(
            targetChatId,
            {
              clientRequestId,
              mode,
              audioFile,
              resumeFromMessageId,
            },
            async (event, eventId) => {
              const eventRunId = 'runId' in event.data ? event.data.runId : runIdRef.value
              if (eventRunId) runIdRef.value = eventRunId
              await handleRunEvent(
                targetChatId,
                event,
                {
                  assistantMessageId: assistantMessageIdRef,
                  terminalEventSeen: terminalEventSeenRef,
                },
                userMessageId
              )
              if (eventId) lastEventIdRef.value = eventId
              if (eventRunId && !terminalEventSeenRef.value) {
                writeRunRecovery({
                  chatId: targetChatId,
                  runId: eventRunId,
                  assistantMessageId: assistantMessageIdRef.value,
                  inputKind,
                  lastEventId: lastEventIdRef.value,
                })
              }
            },
            abortController.signal
          )
        }
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        if (error instanceof StreamStartError && error.status === 409) {
          const conflict = classifyRunAdmissionConflict(error.data)
          if (conflict.action === 'adopt') {
            runIdRef.value = conflict.runId
            await refreshHistoryForChat(targetChatId, 'conflict-active-run')
            const status = await chatApi.getRunStatus(conflict.runId)
            assistantMessageIdRef.value =
              status.assistantMessageId ?? assistantMessageIdRef.value
            await applyPolledRunStatus(targetChatId, status)
            writeRunRecovery({
              chatId: targetChatId,
              runId: conflict.runId,
              assistantMessageId: assistantMessageIdRef.value,
              inputKind,
              lastEventId: null,
            })
            markChatAsNotFresh(targetChatId)
            if (['RUNNING', 'STARTING', 'CANCEL_REQUESTED'].includes(status.status.toUpperCase())) {
              await reconnectRunStream({
                chatId: targetChatId,
                runId: conflict.runId,
                inputKind,
                assistantMessageId: assistantMessageIdRef,
                terminalEventSeen: terminalEventSeenRef,
                lastEventId: lastEventIdRef,
                signal: abortController.signal,
              })
            }
            return
          }

          if (conflict.code === 'IDEMPOTENCY_KEY_REUSED') {
            await refreshHistoryForChat(targetChatId, 'idempotency-key-reused')
            setRunStateForChat(targetChatId, prev => ({
              ...prev,
              status: 'failed',
              lastError: error.message,
            }))
            markChatAsNotFresh(targetChatId)
            return
          }

          console.warn('[chat-run] 409 without runId, refreshing history')
          await refreshHistoryForChat(targetChatId, 'conflict-without-run-id')
          setRunStateForChat(targetChatId, prev => ({
            ...prev,
            status: 'failed',
            lastError: 'Another run is already active for this chat.',
          }))
          markChatAsNotFresh(targetChatId)
          return
        }

        if (runIdRef.value) {
          console.warn('[chat-run] Initial stream interrupted; reconnecting', error)
        } else {
          const errorMessage = toErrorMessage(error, 'Stream failed')
          applyTerminalState(targetChatId, 'failed', {
            assistantMessageId: assistantMessageIdRef.value,
            errorMessage,
          })
        }
      } finally {
        if (
          !terminalEventSeenRef.value &&
          !abortController.signal.aborted &&
          runIdRef.value &&
          !(streamKind === 'text' && USE_WORKER_TEXT_RUNS)
        ) {
          await reconnectRunStream({
            chatId: targetChatId,
            runId: runIdRef.value,
            inputKind,
            assistantMessageId: assistantMessageIdRef,
            terminalEventSeen: terminalEventSeenRef,
            lastEventId: lastEventIdRef,
            signal: abortController.signal,
          })
        }
        delete streamControllersRef.current[targetChatId]
      }

      if (!terminalEventSeenRef.value) {
        const postStreamState = getRunStateForChat(targetChatId)
        if (postStreamState.runId && !isTerminalStatus(postStreamState.status)) {
          await pollRunById(targetChatId, postStreamState.runId, true)
        } else if (!isTerminalStatus(postStreamState.status)) {
          await refreshHistoryForChat(targetChatId, 'disconnect-without-run-id')
          setRunStateForChat(targetChatId, prev => ({
            ...prev,
            status: 'failed',
            lastError: 'Stream disconnected before completion.',
          }))
          markChatAsNotFresh(targetChatId)
        }
      }
    },
    [
      applyTerminalState,
      getRunStateForChat,
      handleRunEvent,
      markChatAsFresh,
      markChatAsNotFresh,
      pollRunById,
      refreshHistoryForChat,
      reconnectRunStream,
      setRunStateForChat,
    ]
  )

  useEffect(() => {
    if (!chatId || streamControllersRef.current[chatId]) return
    const recovery = readRunRecovery()
    if (!recovery || recovery.chatId !== chatId) return

    const controller = new AbortController()
    streamControllersRef.current[chatId] = controller
    const assistantMessageId = { value: recovery.assistantMessageId }
    const terminalEventSeen = { value: false }
    const lastEventId = { value: recovery.lastEventId }

    void (async () => {
      await refreshHistoryForChat(chatId, 'refresh-recovery')
      try {
        const status = await chatApi.getRunStatus(recovery.runId)
        await applyPolledRunStatus(chatId, status)
        const rawStatus = status.status.toUpperCase()
        if (!['RUNNING', 'STARTING', 'CANCEL_REQUESTED'].includes(rawStatus)) {
          clearRunRecovery(recovery.runId)
          return
        }

        assistantMessageId.value = status.assistantMessageId ?? assistantMessageId.value
        lastEventId.value = status.replayCheckpointEventId ?? lastEventId.value
        setRunStateForChat(chatId, prev => ({
          ...prev,
          runId: recovery.runId,
          assistantMessageId: assistantMessageId.value,
          inputKind: recovery.inputKind,
          status: rawStatus === 'CANCEL_REQUESTED' ? 'cancel_requested' : 'running',
          lastError: null,
        }))
        await reconnectRunStream({
          chatId,
          runId: recovery.runId,
          inputKind: recovery.inputKind,
          assistantMessageId,
          terminalEventSeen,
          lastEventId,
          signal: controller.signal,
        })
      } catch (error) {
        console.error('[chat-run] Failed to recover refreshed run', error)
      } finally {
        if (streamControllersRef.current[chatId] === controller) {
          delete streamControllersRef.current[chatId]
        }
      }
    })()

    return () => controller.abort()
  }, [
    applyPolledRunStatus,
    chatId,
    reconnectRunStream,
    refreshHistoryForChat,
    setRunStateForChat,
  ])

  const sendText = useCallback(
    async (targetChatId: string, content: string) => {
      const trimmed = content.trim()
      if (!targetChatId || !trimmed) return

      const runState = getRunStateForChat(targetChatId)
      if (!isTerminalStatus(runState.status)) return

      const now = new Date().toISOString()
      const userMessageId = uuidv4()
      const assistantMessageId = uuidv4()

      appendMessages([
        {
          id: userMessageId,
          chatId: targetChatId,
          role: 'user',
          content: trimmed,
          createdAt: now,
          status: MessageStatus.COMPLETED,
        },
        {
          id: assistantMessageId,
          chatId: targetChatId,
          role: 'assistant',
          content: '',
          createdAt: now,
          status: MessageStatus.STREAMING,
          items: [],
        },
      ])

      rememberMessageId(targetChatId, userMessageId)
      rememberMessageId(targetChatId, assistantMessageId)
      touchChatRecency(targetChatId)

      await executeRunStream({
        chatId: targetChatId,
        clientRequestId: uuidv4(),
        inputKind: 'text',
        mode: 'new',
        streamKind: 'text',
        content: trimmed,
        assistantMessageId,
        userMessageId,
      })
    },
    [appendMessages, executeRunStream, getRunStateForChat, rememberMessageId, touchChatRecency]
  )

  const sendVoice = useCallback(
    async (targetChatId: string, audioFile: File) => {
      if (!targetChatId) return
      const runState = getRunStateForChat(targetChatId)
      if (!isTerminalStatus(runState.status)) return

      const now = new Date().toISOString()
      const userMessageId = uuidv4()
      const assistantMessageId = uuidv4()

      appendMessages([
        {
          id: userMessageId,
          chatId: targetChatId,
          role: 'user',
          content: '',
          createdAt: now,
          status: MessageStatus.STREAMING,
          streamStatus: {
            status: 'processing',
            message: 'Transcribing audio...',
          },
        },
        {
          id: assistantMessageId,
          chatId: targetChatId,
          role: 'assistant',
          content: '',
          createdAt: now,
          status: MessageStatus.STREAMING,
          items: [],
        },
      ])

      rememberMessageId(targetChatId, userMessageId)
      rememberMessageId(targetChatId, assistantMessageId)
      touchChatRecency(targetChatId)

      await executeRunStream({
        chatId: targetChatId,
        clientRequestId: uuidv4(),
        inputKind: 'voice',
        mode: 'new',
        streamKind: 'voice',
        audioFile,
        assistantMessageId,
        userMessageId,
      })
    },
    [appendMessages, executeRunStream, getRunStateForChat, rememberMessageId, touchChatRecency]
  )

  const cancelActiveRun = useCallback(async () => {
    if (!chatId) return
    const current = getRunStateForChat(chatId)
    if (current.status !== 'running' && current.status !== 'starting') return
    if (!current.runId) return

    const now = Date.now()
    const debounceUntil = cancelDebounceUntilRef.current[current.runId] ?? 0
    if (now < debounceUntil) return
    cancelDebounceUntilRef.current[current.runId] = now + CANCEL_DEBOUNCE_MS

    setRunStateForChat(chatId, prev => ({
      ...prev,
      status: 'cancel_requested',
    }))

    try {
      await chatApi.cancelRun(current.runId)
    } catch (error) {
      console.error('[chat-run] Cancel request failed', error)
      setRunStateForChat(chatId, prev => ({
        ...prev,
        status: 'running',
        lastError: toErrorMessage(error, 'Cancel request failed'),
      }))
    }
  }, [chatId, getRunStateForChat, setRunStateForChat])

  const resumeFromMessage = useCallback(
    async (messageId?: string) => {
      if (!chatId) return
      const current = getRunStateForChat(chatId)
      if (!isTerminalStatus(current.status)) return

      const selectedMessageId =
        messageId ??
        current.assistantMessageId ??
        [...messagesRef.current]
          .reverse()
          .find(msg => msg.role === 'assistant' && msg.status === MessageStatus.INCOMPLETE)?.id

      if (!selectedMessageId) return

      patchMessage(selectedMessageId, {
        status: MessageStatus.STREAMING,
      })

      await executeRunStream({
        chatId,
        clientRequestId: uuidv4(),
        inputKind: current.inputKind ?? 'text',
        mode: 'resume',
        streamKind: 'text',
        resumeFromMessageId: selectedMessageId,
        assistantMessageId: selectedMessageId,
      })
    },
    [chatId, executeRunStream, getRunStateForChat, patchMessage]
  )

  const canRetryMessage = useCallback((messageId: string): boolean => {
    const message = messagesRef.current.find(msg => msg.id === messageId)
    if (!message || message.role !== 'assistant' || message.status !== MessageStatus.ERROR) {
      return false
    }
    return Boolean(findRetryContent(messagesRef.current, messageId))
  }, [])

  const retryFromMessage = useCallback(
    async (messageId: string) => {
      if (!chatId) return
      const current = getRunStateForChat(chatId)
      if (!isTerminalStatus(current.status)) return

      const content = findRetryContent(messagesRef.current, messageId)
      if (!content) {
        setRunStateForChat(chatId, prev => ({
          ...prev,
          lastError: 'Cannot retry: original user message is missing.',
        }))
        return
      }

      await sendText(chatId, content)
    },
    [chatId, getRunStateForChat, sendText, setRunStateForChat]
  )

  const canResumeMessage = useCallback((messageId: string): boolean => {
    const message = messagesRef.current.find(msg => msg.id === messageId)
    if (!message || message.role !== 'assistant') return false
    return message.status === MessageStatus.INCOMPLETE
  }, [])

  const pollActiveRun = useCallback(async () => {
    if (!chatId) return
    const current = getRunStateForChat(chatId)
    if (!current.runId) return
    await pollRunById(chatId, current.runId, true)
  }, [chatId, getRunStateForChat, pollRunById])

  useEffect(() => {
    if (!chatId) return
    if (isTerminalStatus(currentRunStatus) || !currentRunId) return

    const maybePoll = () => {
      const latest = getRunStateForChat(chatId)
      if (!latest.runId || isTerminalStatus(latest.status)) return
      void pollRunById(chatId, latest.runId)
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        maybePoll()
      }
    }

    const onFocus = () => {
      maybePoll()
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('focus', onFocus)

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('focus', onFocus)
    }
  }, [chatId, currentRunId, currentRunStatus, getRunStateForChat, pollRunById])

  const value = useMemo<ChatRunContextProps>(() => {
    const isBusy =
      currentRunState.status === 'starting' ||
      currentRunState.status === 'running' ||
      currentRunState.status === 'cancel_requested'

    return {
      ...currentRunState,
      isBusy,
      canCancel:
        Boolean(currentRunState.runId) &&
        (currentRunState.status === 'running' || currentRunState.status === 'starting'),
      sendText,
      sendVoice,
      cancelActiveRun,
      resumeFromMessage,
      retryFromMessage,
      canResumeMessage,
      canRetryMessage,
      pollActiveRun,
    }
  }, [
    canResumeMessage,
    canRetryMessage,
    cancelActiveRun,
    currentRunState,
    pollActiveRun,
    retryFromMessage,
    resumeFromMessage,
    sendText,
    sendVoice,
  ])

  return <ChatRunContext.Provider value={value}>{children}</ChatRunContext.Provider>
}

export const useChatRun = (): ChatRunContextProps => {
  const context = useContext(ChatRunContext)
  if (!context) {
    throw new Error('useChatRun must be used within ChatRunProvider')
  }
  return context
}
