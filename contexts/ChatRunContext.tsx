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
import {
  RunStatusResponse,
  StreamStartError,
  chatApi,
  normalizeMessageStatus,
} from '@/lib/api/chat'
import { ChatRunSseEvent } from '@/lib/api/utils'
import { Message, MessageStatus, RunProgressEntry, RunTimelineItem } from '@/types/chat'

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

const extractConflictRunId = (data: unknown): string | null => {
  if (!data || typeof data !== 'object') return null
  const record = data as Record<string, unknown>
  if (typeof record.runId === 'string' && record.runId.length > 0) {
    return record.runId
  }
  if (typeof record.activeRunId === 'string' && record.activeRunId.length > 0) {
    return record.activeRunId
  }
  if (
    record.activeRun &&
    typeof record.activeRun === 'object' &&
    typeof (record.activeRun as Record<string, unknown>).runId === 'string'
  ) {
    return (record.activeRun as Record<string, unknown>).runId as string
  }
  return null
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const readNonEmptyString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

const TOOL_RESULT_MESSAGE_FIELDS = new Set([
  'id',
  'messageId',
  'message_id',
  'role',
  'createdAt',
  'created_at',
  'status',
  'customContent',
  'tool_calls',
  'toolCalls',
  'streamStatus',
  'content',
  'data',
  'runId',
])

const extractToolMetadataContent = (raw: Record<string, unknown>): Message['content'] | null => {
  const component = readNonEmptyString(raw.component)
  if (!component) return null

  const metadata = Object.fromEntries(
    Object.entries(raw).filter(([key]) => !TOOL_RESULT_MESSAGE_FIELDS.has(key))
  )

  return {
    metadata,
    data: raw.data ?? null,
  }
}

const normalizeToolResultMessage = (
  chatId: string,
  raw: Record<string, unknown>,
  runId?: string
): Message | null => {
  const roleValue = typeof raw.role === 'string' ? raw.role.toLowerCase() : 'assistant'
  const role: Message['role'] =
    roleValue === 'tool' || roleValue === 'user' || roleValue === 'assistant'
      ? roleValue
      : 'assistant'

  const createdAt =
    readNonEmptyString(raw.createdAt) ??
    readNonEmptyString(raw.created_at) ??
    new Date().toISOString()

  const id =
    readNonEmptyString(raw.id) ??
    readNonEmptyString(raw.messageId) ??
    readNonEmptyString(raw.message_id) ??
    uuidv4()

  const normalizedContent =
    raw.content !== undefined
      ? typeof raw.content === 'string'
        ? raw.content
        : isRecord(raw.content)
          ? raw.content
          : String(raw.content)
      : extractToolMetadataContent(raw)

  if (normalizedContent === null) {
    console.warn(
      '[chat-run] Ignoring unsupported tool result payload',
      JSON.stringify({
        chatId,
        runId: runId ?? null,
        keys: Object.keys(raw),
      })
    )
    return null
  }

  return {
    id,
    chatId,
    role,
    content: normalizedContent,
    createdAt,
    status: normalizeMessageStatus(raw.status),
    customContent: raw.customContent as Message['customContent'],
    tool_calls: Array.isArray(raw.tool_calls)
      ? (raw.tool_calls as Message['tool_calls'])
      : Array.isArray(raw.toolCalls)
        ? (raw.toolCalls as Message['tool_calls'])
        : undefined,
    streamStatus: undefined,
  }
}

const mergeRunProgress = (
  current: Message['runProgress'],
  entry: RunProgressEntry
): Message['runProgress'] => {
  const now = new Date().toISOString()
  const entries = current?.entries.filter(item => item.seq !== entry.seq) ?? []
  entries.push(entry)
  entries.sort((a, b) => a.seq - b.seq)

  return {
    runId: entry.runId,
    startedAt: current?.startedAt ?? now,
    updatedAt: now,
    entries,
  }
}

const readContentText = (content: RunTimelineItem['content']): string => {
  if (typeof content === 'string') return content
  if (isRecord(content) && typeof content.text === 'string') return content.text
  return ''
}

const writeContentText = (
  content: RunTimelineItem['content'],
  text: string
): RunTimelineItem['content'] => {
  if (isRecord(content)) {
    return { ...content, text }
  }

  return { text }
}

const sortRunItems = (items: RunTimelineItem[]): RunTimelineItem[] =>
  [...items].sort((a, b) => {
    if (a.seq !== b.seq) return a.seq - b.seq
    return a.id.localeCompare(b.id)
  })

const mergeRunItem = (
  currentItems: RunTimelineItem[] | undefined,
  nextItem: RunTimelineItem
): RunTimelineItem[] => {
  const withoutExisting = (currentItems ?? []).filter(item => item.id !== nextItem.id)
  return sortRunItems([...withoutExisting, nextItem])
}

const applyRunItemDelta = (
  currentItems: RunTimelineItem[] | undefined,
  delta: Extract<ChatRunSseEvent, { type: 'run.item.delta' }>['data']
): RunTimelineItem[] | null => {
  const items = currentItems ?? []
  const index = items.findIndex(item => item.id === delta.itemId)
  if (index < 0) return null

  const nextItems = [...items]
  const item = nextItems[index]

  if (delta.type === 'assistant_text') {
    const currentText = readContentText(item.content)
    nextItems[index] = {
      ...item,
      type: delta.type,
      seq: delta.seq ?? item.seq,
      content: writeContentText(item.content, currentText + (delta.delta ?? '')),
      updatedAt: new Date().toISOString(),
    }
  } else if (delta.type === 'progress') {
    nextItems[index] = {
      ...item,
      type: delta.type,
      seq: delta.seq ?? item.seq,
      content: delta.content ?? item.content,
      updatedAt: new Date().toISOString(),
    }
  } else {
    nextItems[index] = {
      ...item,
      type: delta.type,
      seq: delta.seq ?? item.seq,
      content: delta.content ?? item.content,
      updatedAt: new Date().toISOString(),
    }
  }

  return sortRunItems(nextItems)
}

const buildAssistantTextContent = (items: RunTimelineItem[]): string => {
  return sortRunItems(items)
    .filter(item => item.type === 'assistant_text')
    .map(item => readContentText(item.content))
    .filter(Boolean)
    .join('\n\n')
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
  const messageBuffersRef = useRef<Record<string, Record<string, string>>>({})
  const runProgressBuffersRef = useRef<Record<string, Record<string, Message['runProgress']>>>({})
  const runItemBuffersRef = useRef<Record<string, Record<string, RunTimelineItem[]>>>({})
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
    return () => {
      for (const controller of Object.values(streamControllersRef.current)) {
        controller.abort()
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

  const upsertMessage = useCallback(
    (targetChatId: string, message: Message) => {
      const normalized = message.chatId ? message : { ...message, chatId: targetChatId }
      if (hasMessageId(targetChatId, normalized.id)) {
        patchMessage(normalized.id, normalized)
      } else {
        appendMessages([normalized])
      }
      rememberMessageId(targetChatId, normalized.id)
    },
    [appendMessages, hasMessageId, patchMessage, rememberMessageId]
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

  const patchAssistantRunItems = useCallback(
    (targetChatId: string, assistantMessageId: string, items: RunTimelineItem[], runId: string) => {
      if (!runItemBuffersRef.current[targetChatId]) {
        runItemBuffersRef.current[targetChatId] = {}
      }

      const sortedItems = sortRunItems(items)
      runItemBuffersRef.current[targetChatId][assistantMessageId] = sortedItems

      patchMessage(assistantMessageId, {
        runId,
        items: sortedItems,
        content: buildAssistantTextContent(sortedItems),
        streamStatus: undefined,
      })
    },
    [patchMessage]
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
      delete messageBuffersRef.current[targetChatId]
      delete runProgressBuffersRef.current[targetChatId]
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
    },
    [
      getRunStateForChat,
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
        case 'status': {
          if (!assistantMessageId.value) return
          patchMessage(assistantMessageId.value, {
            streamStatus: {
              status: event.data.status as NonNullable<Message['streamStatus']>['status'],
              message: event.data.message,
            },
          })
          return
        }
        case 'run.progress': {
          const targetAssistantId =
            assistantMessageId.value ?? getRunStateForChat(targetChatId).assistantMessageId
          if (!targetAssistantId) return

          const currentMessage = messagesRef.current.find(msg => msg.id === targetAssistantId)
          const currentProgress =
            runProgressBuffersRef.current[targetChatId]?.[targetAssistantId] ??
            currentMessage?.runProgress
          const nextProgress = mergeRunProgress(currentProgress, event.data)

          if (!runProgressBuffersRef.current[targetChatId]) {
            runProgressBuffersRef.current[targetChatId] = {}
          }
          runProgressBuffersRef.current[targetChatId][targetAssistantId] = nextProgress

          patchMessage(targetAssistantId, {
            runProgress: nextProgress,
            streamStatus: undefined,
          })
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

          patchAssistantRunItems(targetChatId, targetAssistantId, nextItems, event.data.runId)
          return
        }
        case 'run.item.completed': {
          const targetAssistantId =
            assistantMessageId.value ?? getRunStateForChat(targetChatId).assistantMessageId
          if (!targetAssistantId) return

          upsertAssistantRunItem(targetChatId, targetAssistantId, event.data.item)
          return
        }
        case 'message.assistant.delta': {
          const messageId = event.data.messageId
          assistantMessageId.value = messageId
          const buffersForChat = messageBuffersRef.current[targetChatId] ?? {}
          const current = buffersForChat[messageId] ?? ''
          const nextContent = current + event.data.delta
          if (!messageBuffersRef.current[targetChatId]) {
            messageBuffersRef.current[targetChatId] = {}
          }
          messageBuffersRef.current[targetChatId][messageId] = nextContent

          const patch: Partial<Message> = {
            content: nextContent,
            status: MessageStatus.STREAMING,
            streamStatus: undefined,
          }

          if (hasMessageId(targetChatId, messageId)) {
            patchMessage(messageId, patch)
          } else {
            appendMessages([
              {
                id: messageId,
                chatId: targetChatId,
                role: 'assistant',
                content: nextContent,
                createdAt: new Date().toISOString(),
                status: MessageStatus.STREAMING,
              },
            ])
            rememberMessageId(targetChatId, messageId)
          }
          return
        }
        case 'message.tool.result': {
          const normalized = normalizeToolResultMessage(
            targetChatId,
            event.data.message,
            event.data.runId
          )
          if (normalized) {
            upsertMessage(targetChatId, normalized)
          }
          return
        }
        case 'message.assistant.checkpoint': {
          const legacyBufferedLength = (
            messageBuffersRef.current[targetChatId]?.[event.data.messageId] ?? ''
          ).length
          const itemBufferedLength = buildAssistantTextContent(
            getBufferedRunItems(targetChatId, event.data.messageId)
          ).length
          const bufferedLength = Math.max(legacyBufferedLength, itemBufferedLength)

          if (bufferedLength < event.data.length) {
            console.warn(
              '[chat-run] Assistant checkpoint length anomaly',
              JSON.stringify({
                chatId: targetChatId,
                messageId: event.data.messageId,
                expectedLength: event.data.length,
                bufferedLength,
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
      upsertMessage,
    ]
  )

  const executeRunStream = useCallback(
    async (options: ExecuteRunStreamOptions): Promise<void> => {
      const {
        chatId: targetChatId,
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

      const abortController = new AbortController()
      streamControllersRef.current[targetChatId] = abortController

      try {
        if (streamKind === 'text') {
          await chatApi.streamTextRun(
            targetChatId,
            {
              mode,
              content,
              resumeFromMessageId,
            },
            event =>
              void handleRunEvent(
                targetChatId,
                event,
                {
                  assistantMessageId: assistantMessageIdRef,
                  terminalEventSeen: terminalEventSeenRef,
                },
                userMessageId
              ),
            abortController.signal
          )
        } else {
          await chatApi.streamVoiceRun(
            targetChatId,
            {
              mode,
              audioFile,
              resumeFromMessageId,
            },
            event =>
              void handleRunEvent(
                targetChatId,
                event,
                {
                  assistantMessageId: assistantMessageIdRef,
                  terminalEventSeen: terminalEventSeenRef,
                },
                userMessageId
              ),
            abortController.signal
          )
        }
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        if (error instanceof StreamStartError && error.status === 409) {
          const conflictRunId = extractConflictRunId(error.data)
          if (conflictRunId) {
            await refreshHistoryForChat(targetChatId, 'conflict-active-run')
            setRunStateForChat(targetChatId, prev => ({
              ...prev,
              runId: conflictRunId,
              status: 'running',
              lastError: null,
            }))
            markChatAsNotFresh(targetChatId)
            await pollRunById(targetChatId, conflictRunId, true)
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

        const errorMessage = toErrorMessage(error, 'Stream failed')
        applyTerminalState(targetChatId, 'failed', {
          assistantMessageId: assistantMessageIdRef.value,
          errorMessage,
        })
      } finally {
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
      setRunStateForChat,
    ]
  )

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
    if (current.status !== 'running') return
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
      canCancel: Boolean(currentRunState.runId) && currentRunState.status === 'running',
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
