'use client'

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useRouter } from '@/i18n/routing'
import { useTranslations } from 'next-intl'
import { useChatList } from '@/contexts/ChatListContext'
import { useChatThread } from '@/contexts/ChatThreadContext'
import { useChatRun } from '@/contexts/ChatRunContext'
import { useAutocomplete } from '@/hooks/useAutocomplete'
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder'
import { RecordingView } from '../RecordingView'
import { TextInputView } from '../TextInputView'
import { AutocompleteSuggestions } from '../AutocompleteSuggestions'
import { AutocompleteSuggestionsMenu } from '../AutocompleteSuggestionsMenu'
import {
  getThreadScrollEventTarget,
  isThreadNearBottom,
  scrollThreadToBottom,
  useThreadScrollRootResolver,
} from '@/hooks/useThreadScrollRoot'
import { ChatComposerCta } from './ChatComposerCta'

const SCROLL_CTA_THRESHOLD_PX = 120
const CTA_EXPANDED_FALLBACK_WIDTH_PX = 108
const CTA_EXPANDED_PADDING_X_PX = 8

export const ChatComposerController: React.FC = memo(() => {
  const [text, setText] = useState('')
  const [isInputFocused, setIsInputFocused] = useState(false)
  const [dismissedSuggestionQuery, setDismissedSuggestionQuery] = useState<string | null>(null)
  const [isNearBottom, setIsNearBottom] = useState(true)
  const [expandedCtaWidth, setExpandedCtaWidth] = useState(CTA_EXPANDED_FALLBACK_WIDTH_PX)
  const newChatMeasureRef = useRef<HTMLSpanElement | null>(null)
  const resolveScrollRoot = useThreadScrollRootResolver()
  const router = useRouter()
  const tChatList = useTranslations('chatList')
  const tMessageList = useTranslations('chat.messageList')
  const newChatLabel = tChatList('newChat')

  const { chatId, createAndSelectNewChat } = useChatList()
  const { messages } = useChatThread()
  const { isBusy, canCancel, cancelActiveRun, sendText, sendVoice } = useChatRun()
  const sending = isBusy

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
  const showSuggestionMenu =
    isInputFocused &&
    text.trim().length >= 3 &&
    text.trim() !== dismissedSuggestionQuery &&
    suggestions.length > 0 &&
    !sending &&
    recordingState !== 'recording'

  const handleCancelRun = useCallback(async () => {
    if (!canCancel) return
    await cancelActiveRun()
  }, [canCancel, cancelActiveRun])

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      setDismissedSuggestionQuery(suggestion.trim())
      setText(suggestion)
      clearSuggestions()
    },
    [clearSuggestions]
  )

  const handleTextChange = useCallback((nextText: string) => {
    setDismissedSuggestionQuery(null)
    setText(nextText)
  }, [])

  const ensureTargetChatId = useCallback(async (): Promise<string | null> => {
    if (chatId) {
      return chatId
    }

    try {
      return await createAndSelectNewChat()
    } catch {
      return null
    }
  }, [chatId, createAndSelectNewChat])

  const handleSend = useCallback(async () => {
    const trimmed = text.trim()
    if (!trimmed || sending) return
    clearSuggestions()

    const targetChatId = await ensureTargetChatId()
    if (!targetChatId) {
      return
    }

    setText('')
    await sendText(targetChatId, trimmed)
  }, [clearSuggestions, ensureTargetChatId, sendText, sending, text])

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
      if (sending) return
      clearSuggestions()

      const targetChatId = await ensureTargetChatId()
      if (!targetChatId) {
        return
      }

      await sendVoice(targetChatId, audioFile)
    },
    [clearSuggestions, ensureTargetChatId, sendVoice, sending]
  )

  const handleVoiceClick = useCallback(async () => {
    if (sending && recordingState !== 'recording') return

    if (recordingState === 'recording') {
      const audioFile = await stopRecording()
      if (audioFile) {
        await handleVoiceSend(audioFile)
      }
      return
    }

    if (recordingState === 'idle') {
      await startRecording()
    }
  }, [handleVoiceSend, recordingState, sending, startRecording, stopRecording])

  useEffect(() => {
    if (messages.length === 0) return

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

  const showCta = messages.length > 0
  const ctaLabel = useMemo(
    () => (isNearBottom ? newChatLabel : tMessageList('scrollToBottom')),
    [isNearBottom, newChatLabel, tMessageList]
  )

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
    <div className="flex w-full flex-col">
      <AnimatePresence>
        {showCta ? (
          <ChatComposerCta
            ctaLabel={ctaLabel}
            expandedWidth={expandedCtaWidth}
            isNearBottom={isNearBottom}
            measureRef={newChatMeasureRef}
            newChatLabel={newChatLabel}
            onClick={handleCtaClick}
          />
        ) : null}
      </AnimatePresence>

      <div className="bg-card supports-[backdrop-filter]:bg-card/90 relative flex w-full flex-col overflow-visible rounded-4xl border shadow-lg backdrop-blur-sm">
        <AutocompleteSuggestionsMenu
          suggestions={suggestions}
          open={showSuggestionMenu}
          onSuggestionClick={handleSuggestionClick}
        />

        <TextInputView
          text={text}
          sending={sending}
          onTextChange={handleTextChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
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
              sending={sending}
              canCancelRun={canCancel}
              text={text}
              recordingState={recordingState}
              recordingError={recordingError}
              onSend={handleSend}
              onCancelRun={handleCancelRun}
              onVoiceClick={handleVoiceClick}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
})

ChatComposerController.displayName = 'ChatComposerController'
