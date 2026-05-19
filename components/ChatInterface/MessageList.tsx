'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Message, MessageStatus } from '../../types/chat'
import { CustomAssistantMessage } from './CustomAssistantMessage'
import { RunProgressTimeline } from './RunProgressTimeline'
import { StatusIndicator } from './StatusIndicator'
import { markdownComponents } from '@/components/shared/markdownComponents'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Check, Copy } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useChatRun } from '@/contexts/ChatRunContext'
import { CHAT_CONTENT_MAX_WIDTH_CLASS } from '@/components/ChatView/composer/constants'
import { cn } from '@/lib/utils'
import {
  getThreadScrollEventTarget,
  isThreadNearBottom,
  scrollThreadToBottom,
  useThreadScrollRootResolver,
} from '@/hooks/useThreadScrollRoot'

const SCROLL_SNAP_THRESHOLD_PX = 120

interface MessageListProps {
  messages: Message[]
  loading: boolean
  chatId: string | undefined
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isTravelArtifactMessage = (message: Message): boolean => {
  if (!isRecord(message.content)) return false

  if (message.content.component === 'travel_artifact') {
    return true
  }

  const metadata = isRecord(message.content.metadata) ? message.content.metadata : null
  return metadata?.component === 'travel_artifact'
}

const MessageList = React.memo(({ messages, loading, chatId }: MessageListProps) => {
  const shouldAutoScrollRef = useRef(true)
  const pendingInitialSnapChatIdRef = useRef<string | undefined>(chatId)
  const resolveScrollRoot = useThreadScrollRootResolver()
  const t = useTranslations('chat.messageList')
  const { resumeFromMessage, retryFromMessage, canResumeMessage, canRetryMessage, isBusy } =
    useChatRun()

  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    shouldAutoScrollRef.current = true
    pendingInitialSnapChatIdRef.current = chatId
  }, [chatId])

  useEffect(() => {
    const scrollRoot = resolveScrollRoot()
    if (!scrollRoot) return

    const handleScroll = () => {
      shouldAutoScrollRef.current = isThreadNearBottom(scrollRoot, SCROLL_SNAP_THRESHOLD_PX)
    }
    const scrollEventTarget = getThreadScrollEventTarget(scrollRoot)

    handleScroll()
    scrollEventTarget.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      scrollEventTarget.removeEventListener('scroll', handleScroll)
    }
  }, [resolveScrollRoot])

  // Perform the initial per-chat snap after layout commit when history is ready.
  useLayoutEffect(() => {
    const scrollRoot = resolveScrollRoot()
    if (!scrollRoot) return
    if (pendingInitialSnapChatIdRef.current !== chatId) return
    if (loading) return

    scrollThreadToBottom(scrollRoot)
    shouldAutoScrollRef.current = true
    pendingInitialSnapChatIdRef.current = undefined
  }, [chatId, loading, messages.length, resolveScrollRoot])

  // Continue auto-scroll only while user remains near bottom (or during loading updates).
  useLayoutEffect(() => {
    const scrollRoot = resolveScrollRoot()
    if (!scrollRoot) return
    if (pendingInitialSnapChatIdRef.current === chatId) return

    if (shouldAutoScrollRef.current || loading) {
      scrollThreadToBottom(scrollRoot)
    }
  }, [messages, loading, chatId, resolveScrollRoot])

  const handleCopy = async (message: Message) => {
    const textToCopy =
      typeof message.content === 'string' ? message.content : JSON.stringify(message.content)
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy)
      } else {
        // Fallback for browsers that don't support clipboard API
        const textArea = document.createElement('textarea')
        textArea.value = textToCopy
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        textArea.style.top = '-999999px'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        document.execCommand('copy')
        textArea.remove()
      }
      setCopiedId(message.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <div className="relative mt-8 flex grow flex-col items-center">
      <div
        className={cn('flex w-full grow flex-col gap-2 pb-4', CHAT_CONTENT_MAX_WIDTH_CLASS)}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-atomic="false"
        aria-label="Chat messages"
      >
        {messages.map((msg, index) => {
          const key = msg.id ?? index
          const isUser = msg.role === 'user'
          const isAssistant = msg.role === 'assistant'
          const showResumeAction = isAssistant && msg.status === MessageStatus.INCOMPLETE
          const showRetryAction = isAssistant && msg.status === MessageStatus.ERROR
          const canResume = showResumeAction && canResumeMessage(msg.id) && !isBusy
          const canRetry = showRetryAction && canRetryMessage(msg.id) && !isBusy
          const isTravelArtifact = isTravelArtifactMessage(msg)
          const hasRunProgress = isAssistant && Boolean(msg.runProgress)

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full"
            >
              <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`flex flex-col ${isUser ? 'group/user-message' : ''}`}
                  style={{
                    maxWidth: isUser ? '70%' : '100%',
                    width: isUser ? 'auto' : '100%',
                  }}
                >
                  <div
                    className={cn(
                      'text-foreground rounded-2xl [overflow-wrap:anywhere] break-words whitespace-normal',
                      isTravelArtifact || hasRunProgress ? 'px-0 py-0' : 'px-4 py-2.5',
                      msg.role === 'user'
                        ? 'bg-accent border-border/70 border shadow-[0_1px_2px_rgb(0_0_0_/_.06)] backdrop-blur-[1px]'
                        : 'bg-transparent'
                    )}
                  >
                    {isAssistant && msg.runProgress && (
                      <RunProgressTimeline progress={msg.runProgress} status={msg.status} />
                    )}

                    <AnimatePresence mode="wait">
                      {isAssistant && !msg.runProgress && msg.streamStatus && !msg.content && (
                        <StatusIndicator
                          status={msg.streamStatus.status}
                          message={msg.streamStatus.message}
                        />
                      )}
                    </AnimatePresence>

                    {msg.content &&
                      typeof msg.content === 'object' &&
                      msg.content !== null &&
                      CustomAssistantMessage(msg)}
                    {msg.content && typeof msg.content === 'string' && (
                      <div className={cn(hasRunProgress && 'px-4 py-2.5')}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    )}

                    {(showResumeAction || showRetryAction) && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {showResumeAction && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void resumeFromMessage(msg.id)}
                            disabled={!canResume}
                          >
                            {t('resume')}
                          </Button>
                        )}
                        {showRetryAction && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void retryFromMessage(msg.id)}
                            disabled={!canRetry}
                          >
                            {t('retry')}
                          </Button>
                        )}
                        {showRetryAction && !canRetryMessage(msg.id) && (
                          <span className="text-muted-foreground text-xs">
                            {t('retryUnavailable')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="mt-1 flex justify-end">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleCopy(msg)}
                            aria-label={t('copy')}
                            className="text-muted-foreground hover:text-foreground focus-visible:text-foreground size-7 rounded-full opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/user-message:opacity-100 [@media(hover:hover)]:group-hover/user-message:opacity-100"
                          >
                            {copiedId === msg.id ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          <p>{t('copy')}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
})

MessageList.displayName = 'MessageList'

export default MessageList
