'use client'

import { useState, useCallback, useRef, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { v4 as uuidv4 } from 'uuid'
import { chatApi } from '../../lib/api/chat'
import { useChat } from '../../contexts/ChatContext'
import { useAutocomplete } from '../../hooks/useAutocomplete'
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight'
import { MessageStatus, Message } from '../../types/chat'
import { MESSAGE_INPUT_CONFIG } from '../../lib/animations/messageInput'
import { SIDEBAR_CONFIG } from '../../lib/animations/sidebar'
import { useSidebar } from '../ui/sidebar'
import { RecordingView } from './RecordingView'
import { TextInputView } from './TextInputView'
import { AutocompleteSuggestions } from './AutocompleteSuggestions'

export const MessageInput: React.FC = memo(() => {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const { isKeyboardOpen } = useKeyboardHeight()
  const { state: sidebarState, isMobile } = useSidebar()

  const {
    chatId,
    setChats,
    appendMessages,
    patchMessage,
    markChatAsFresh,
    markChatAsNotFresh,
    createAndSelectNewChat,
  } = useChat()

  // Use chatId for position instead of messages.length to prevent flickering during chat switches
  // When messages are cleared during navigation, the input should stay positioned based on URL state
  const isInChatContext = Boolean(chatId)

  const { suggestions, clearSuggestions } = useAutocomplete(text)

  const {
    recordingState,
    startRecording,
    stopRecording,
    cancelRecording,
    recordingDuration,
    error: recordingError,
  } = useVoiceRecorder()

  // Use keyboard detection for mobile, falling back to focus state
  const shouldShowAtBottom = isInChatContext || (isMobile && (isKeyboardOpen || isFocused))
  const targetY = shouldShowAtBottom ? '0vh' : '-16vh'

  // Use faster keyboard animation when triggered by keyboard open on mobile
  const transition = prefersReducedMotion
    ? MESSAGE_INPUT_CONFIG.REDUCED_MOTION
    : isMobile && isKeyboardOpen
      ? MESSAGE_INPUT_CONFIG.KEYBOARD
      : MESSAGE_INPUT_CONFIG.CONTAINER
  // On desktop, offset left to account for sidebar width
  const targetLeft = isMobile
    ? '0px'
    : sidebarState === 'expanded'
      ? SIDEBAR_CONFIG.EXPANDED_WIDTH
      : SIDEBAR_CONFIG.COLLAPSED_WIDTH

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

  return (
    <motion.div
      className="pointer-events-none fixed right-0 bottom-0 z-30 flex justify-center px-3 sm:px-4 md:px-6"
      style={{
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
        left: targetLeft,
        // Use CSS transition for left to sync with sidebar's CSS animation
        transition: prefersReducedMotion
          ? 'none'
          : `left ${SIDEBAR_CONFIG.CSS_DURATION} ${SIDEBAR_CONFIG.CSS_EASING}`,
      }}
      initial={false}
      animate={{ y: targetY }}
      transition={transition}
    >
      <div className="bg-card supports-[backdrop-filter]:bg-card/90 pointer-events-auto relative flex w-full max-w-[760px] flex-col overflow-hidden rounded-3xl border shadow-lg backdrop-blur-sm">
        <TextInputView
          text={text}
          sending={sending}
          onTextChange={setText}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        <AnimatePresence mode="wait">
          {recordingState === 'recording' ? (
            <RecordingView
              recordingDuration={recordingDuration}
              onCancel={cancelRecording}
              onSend={handleVoiceClick}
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
    </motion.div>
  )
})

MessageInput.displayName = 'MessageInput'
