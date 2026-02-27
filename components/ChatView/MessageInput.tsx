'use client'

import { useState, useCallback, useRef, useEffect, memo, useMemo, useLayoutEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { v4 as uuidv4 } from 'uuid'
import { chatApi } from '../../lib/api/chat'
import { useRouter } from '@/i18n/routing'
import { useTranslations } from 'next-intl'
import { useChatList } from '../../contexts/ChatListContext'
import { useChatThread } from '../../contexts/ChatThreadContext'
import { useAutocomplete } from '../../hooks/useAutocomplete'
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder'
import { MessageStatus, Message } from '../../types/chat'
import { RecordingView } from './RecordingView'
import { TextInputView } from './TextInputView'
import { AutocompleteSuggestions } from './AutocompleteSuggestions'
import { buttonVariants } from '../ui/button'
import { ArrowDown, MessageCirclePlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  getThreadScrollEventTarget,
  isThreadNearBottom,
  scrollThreadToBottom,
  useThreadScrollRootResolver,
} from '@/hooks/useThreadScrollRoot'

const SCROLL_CTA_THRESHOLD_PX = 120
const CTA_COLLAPSED_SIZE_PX = 36
const CTA_EXPANDED_RADIUS_PX = 16
const CTA_EXPANDED_PADDING_X_PX = 8
const CTA_EXPANDED_FALLBACK_WIDTH_PX = 108
const CTA_MORPH_TRANSITION = {
  type: 'tween' as const,
  duration: 0.2,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
}
const CTA_CONTENT_TRANSITION = {
  type: 'tween' as const,
  duration: 0.16,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
}
const CTA_WRAPPER_TRANSITION = {
  type: 'tween' as const,
  duration: 0.18,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
}

export const MessageInput: React.FC = memo(() => {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [isNearBottom, setIsNearBottom] = useState(true)
  const [expandedCtaWidth, setExpandedCtaWidth] = useState(CTA_EXPANDED_FALLBACK_WIDTH_PX)
  const abortControllerRef = useRef<AbortController | null>(null)
  const newChatMeasureRef = useRef<HTMLSpanElement | null>(null)
  const resolveScrollRoot = useThreadScrollRootResolver()
  const router = useRouter()
  const tChatList = useTranslations('chatList')
  const tMessageList = useTranslations('chat.messageList')
  const newChatLabel = tChatList('newChat')

  const { chatId, setChats, createAndSelectNewChat } = useChatList()
  const { messages, appendMessages, patchMessage, markChatAsFresh, markChatAsNotFresh } =
    useChatThread()

  const { suggestions, clearSuggestions } = useAutocomplete(text)

  const {
    recordingState,
    startRecording,
    stopRecording,
    cancelRecording,
    recordingDuration,
    error: recordingError,
    mediaStream,
  } = useVoiceRecorder()

  const handlePause = useCallback(async () => {
    if (!chatId || !abortControllerRef.current) return
    abortControllerRef.current.abort()
    try {
      await chatApi.cancelStream(chatId)
    } catch (_e) {
      // Silent catch; pausing is best-effort.
    } finally {
      setSending(false)
      abortControllerRef.current = null
    }
  }, [chatId])

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      setText(suggestion)
      clearSuggestions()
    },
    [clearSuggestions]
  )

  const handleSend = useCallback(async () => {
    if (!text.trim()) return
    setSending(true)
    clearSuggestions()

    const abortController = new AbortController()
    abortControllerRef.current = abortController

    let targetChatId
    let isNewChat = false
    if (!chatId) {
      try {
        targetChatId = await createAndSelectNewChat()
        isNewChat = true
      } catch (_e) {
        setSending(false)
        abortControllerRef.current = null
        return
      }
    }
    targetChatId = targetChatId || chatId!
    markChatAsFresh(targetChatId)

    const userMessage = {
      id: uuidv4(),
      chatId: targetChatId,
      role: 'user' as const,
      content: text,
      createdAt: new Date().toISOString(),
      status: MessageStatus.COMPLETED,
    }
    appendMessages([userMessage])
    setText('')

    const assistantId = uuidv4()
    const placeholder = {
      id: assistantId,
      chatId: targetChatId,
      role: 'assistant' as const,
      content: '',
      createdAt: new Date().toISOString(),
      status: MessageStatus.STREAMING,
    }
    appendMessages([placeholder])

    let buffer = ''
    let hasReceivedContent = false
    try {
      await chatApi.postMessageStream(
        targetChatId,
        userMessage.content,
        (chunk: string) => {
          buffer += chunk
          if (!hasReceivedContent) {
            hasReceivedContent = true
            patchMessage(assistantId, { content: buffer, streamStatus: undefined })
          } else {
            patchMessage(assistantId, { content: buffer })
          }
        },
        customData => {
          const message: Message = {
            ...(customData as unknown as Message),
            chatId: targetChatId,
            status: (customData as unknown as Message).status || MessageStatus.COMPLETED,
          }
          appendMessages([message])
        },
        title => setChats(prev => prev.map(c => (c.id === targetChatId ? { ...c, title } : c))),
        (status: string, message?: string) => {
          if (!hasReceivedContent) {
            patchMessage(assistantId, {
              streamStatus: {
                status: status as 'thinking' | 'searching' | 'analyzing' | 'processing',
                message,
              },
            })
          }
        },
        abortController.signal
      )
    } catch (_e) {
      // Intentionally silent; aborts and network errors are handled via UI state.
    } finally {
      if (!isNewChat) {
        setChats(prev =>
          prev.map(c =>
            c.id === targetChatId ? { ...c, finishedAt: new Date().toISOString() } : c
          )
        )
      }
      setSending(false)
      abortControllerRef.current = null
      markChatAsNotFresh(targetChatId)
    }
  }, [
    text,
    chatId,
    createAndSelectNewChat,
    appendMessages,
    patchMessage,
    setChats,
    markChatAsFresh,
    markChatAsNotFresh,
    clearSuggestions,
  ])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        void handleSend()
      }
    },
    [handleSend]
  )

  const handleVoiceSend = useCallback(
    async (audioFile: File) => {
      setSending(true)
      clearSuggestions()

      const abortController = new AbortController()
      abortControllerRef.current = abortController

      let targetChatId
      let isNewChat = false
      if (!chatId) {
        try {
          targetChatId = await createAndSelectNewChat()
          isNewChat = true
        } catch (_e) {
          setSending(false)
          abortControllerRef.current = null
          return
        }
      }
      targetChatId = targetChatId || chatId!
      markChatAsFresh(targetChatId)

      const userId = uuidv4()
      const userPlaceholder = {
        id: userId,
        chatId: targetChatId,
        role: 'user' as const,
        content: '',
        createdAt: new Date().toISOString(),
        status: MessageStatus.STREAMING,
        streamStatus: {
          status: 'processing' as const,
          message: 'Transcribing audio...',
        },
      }
      appendMessages([userPlaceholder])

      const assistantId = uuidv4()
      const assistantPlaceholder = {
        id: assistantId,
        chatId: targetChatId,
        role: 'assistant' as const,
        content: '',
        createdAt: new Date().toISOString(),
        status: MessageStatus.STREAMING,
      }
      appendMessages([assistantPlaceholder])

      let buffer = ''
      let hasReceivedContent = false
      try {
        await chatApi.postVoiceMessageStream(
          targetChatId,
          audioFile,
          transcription => {
            patchMessage(userId, {
              content: transcription,
              status: MessageStatus.COMPLETED,
              streamStatus: undefined,
            })
          },
          chunk => {
            buffer += chunk
            if (!hasReceivedContent) {
              hasReceivedContent = true
              patchMessage(assistantId, { content: buffer, streamStatus: undefined })
            } else {
              patchMessage(assistantId, { content: buffer })
            }
          },
          customData => {
            const message: Message = {
              ...(customData as unknown as Message),
              chatId: targetChatId,
              status: (customData as unknown as Message).status || MessageStatus.COMPLETED,
            }
            appendMessages([message])
          },
          title => setChats(prev => prev.map(c => (c.id === targetChatId ? { ...c, title } : c))),
          (status: string, message?: string) => {
            if (!hasReceivedContent) {
              patchMessage(assistantId, {
                streamStatus: {
                  status: status as 'thinking' | 'searching' | 'analyzing' | 'processing',
                  message,
                },
              })
            }
          },
          abortController.signal
        )
      } catch (_e) {
        // Intentionally silent; aborts and network errors are handled via UI state.
      } finally {
        if (!isNewChat) {
          setChats(prev =>
            prev.map(c =>
              c.id === targetChatId ? { ...c, finishedAt: new Date().toISOString() } : c
            )
          )
        }
        setSending(false)
        abortControllerRef.current = null
        markChatAsNotFresh(targetChatId)
      }
    },
    [
      chatId,
      createAndSelectNewChat,
      appendMessages,
      patchMessage,
      setChats,
      markChatAsFresh,
      markChatAsNotFresh,
      clearSuggestions,
    ]
  )

  const handleVoiceClick = useCallback(async () => {
    if (recordingState === 'recording') {
      const audioFile = await stopRecording()
      if (audioFile) {
        await handleVoiceSend(audioFile)
      }
    } else if (recordingState === 'idle') {
      await startRecording()
    }
  }, [recordingState, stopRecording, startRecording, handleVoiceSend])

  useEffect(() => {
    if (messages.length === 0) {
      setIsNearBottom(true)
      return
    }

    const scrollRoot = resolveScrollRoot()
    if (!scrollRoot) return

    const syncNearBottom = () => {
      setIsNearBottom(isThreadNearBottom(scrollRoot, SCROLL_CTA_THRESHOLD_PX))
    }

    syncNearBottom()
    const scrollEventTarget = getThreadScrollEventTarget(scrollRoot)
    scrollEventTarget.addEventListener('scroll', syncNearBottom, { passive: true })

    return () => {
      scrollEventTarget.removeEventListener('scroll', syncNearBottom)
    }
  }, [messages.length, resolveScrollRoot])

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
        abortControllerRef.current = null
      }
    }
  }, [])

  const showCta = messages.length > 0
  const ctaLabel = useMemo(
    () => (isNearBottom ? newChatLabel : tMessageList('scrollToBottom')),
    [isNearBottom, newChatLabel, tMessageList]
  )
  const targetCtaWidth = isNearBottom ? expandedCtaWidth : CTA_COLLAPSED_SIZE_PX

  const handleCtaClick = useCallback(() => {
    if (isNearBottom) {
      router.push('/')
      return
    }

    const scrollRoot = resolveScrollRoot()
    if (!scrollRoot) return
    scrollThreadToBottom(scrollRoot)
    setIsNearBottom(true)
  }, [isNearBottom, resolveScrollRoot, router])

  useLayoutEffect(() => {
    if (!newChatMeasureRef.current) return
    const measuredWidth = Math.ceil(newChatMeasureRef.current.getBoundingClientRect().width)
    if (measuredWidth > 0) {
      setExpandedCtaWidth(measuredWidth + CTA_EXPANDED_PADDING_X_PX * 2)
    }
  }, [newChatLabel])

  return (
    <div
      className="flex w-full flex-col items-center px-3 pb-4 sm:px-4 md:px-6"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
    >
      <AnimatePresence>
        {showCta ? (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            transition={CTA_WRAPPER_TRANSITION}
            className="mb-2"
          >
            <span className="pointer-events-none invisible absolute -z-10">
              <span
                ref={newChatMeasureRef}
                className="inline-flex items-center text-sm font-medium"
              >
                <MessageCirclePlus className="mr-1 h-4 w-4" />
                {newChatLabel}
              </span>
            </span>
            <motion.button
              type="button"
              onClick={handleCtaClick}
              aria-label={ctaLabel}
              animate={{
                width: targetCtaWidth,
                borderRadius: isNearBottom ? CTA_EXPANDED_RADIUS_PX : CTA_COLLAPSED_SIZE_PX,
                paddingLeft: isNearBottom ? CTA_EXPANDED_PADDING_X_PX : 0,
                paddingRight: isNearBottom ? CTA_EXPANDED_PADDING_X_PX : 0,
              }}
              transition={CTA_MORPH_TRANSITION}
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'sm' }),
                'hover:bg-secondary h-9 overflow-hidden border font-medium shadow-xs'
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isNearBottom ? (
                  <motion.span
                    key="cta-new-chat"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={CTA_CONTENT_TRANSITION}
                    className="flex items-center justify-center whitespace-nowrap"
                  >
                    <MessageCirclePlus className="mr-1 h-4 w-4" />
                    {newChatLabel}
                  </motion.span>
                ) : (
                  <motion.span
                    key="cta-scroll-down"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={CTA_CONTENT_TRANSITION}
                    className="flex items-center justify-center"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="bg-card supports-[backdrop-filter]:bg-card/90 relative flex w-full max-w-[760px] flex-col overflow-hidden rounded-4xl border shadow-lg backdrop-blur-sm">
        <TextInputView
          text={text}
          sending={sending}
          onTextChange={setText}
          onKeyDown={handleKeyDown}
        />

        <AnimatePresence mode="wait">
          {recordingState === 'recording' ? (
            <RecordingView
              recordingDuration={recordingDuration}
              onCancel={cancelRecording}
              onSend={handleVoiceClick}
              mediaStream={mediaStream}
            />
          ) : (
            <AutocompleteSuggestions
              suggestions={suggestions}
              sending={sending}
              text={text}
              recordingState={recordingState}
              recordingError={recordingError}
              onSuggestionClick={handleSuggestionClick}
              onSend={handleSend}
              onPause={handlePause}
              onVoiceClick={handleVoiceClick}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
})

MessageInput.displayName = 'MessageInput'
