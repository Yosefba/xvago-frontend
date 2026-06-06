'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  Message,
  MessageRunProgress,
  MessageStatus,
  RunProgressStatus,
  RunTimelineItem,
} from '../../types/chat'
import { CustomAssistantMessage } from './CustomAssistantMessage'
import { RunProgressTimeline } from './RunProgressTimeline'
import { StatusIndicator } from './StatusIndicator'
import { RunFeedbackActions } from './RunFeedbackActions'
import { markdownComponents } from '@/components/shared/markdownComponents'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { CenteredSnackbar } from '@/components/ui/centered-snackbar'
import { Check, Copy } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useChatRun } from '@/contexts/ChatRunContext'
import { CHAT_CONTENT_MAX_WIDTH_CLASS } from '@/components/ChatView/composer/constants'
import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/use-mobile'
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
  if (
    message.items?.some(
      item =>
        item.type === 'artifact' &&
        isRecord(item.content) &&
        item.content.component === 'travel_artifact'
    )
  ) {
    return true
  }

  if (!isRecord(message.content)) return false

  if (message.content.component === 'travel_artifact') {
    return true
  }

  const metadata = isRecord(message.content.metadata) ? message.content.metadata : null
  return metadata?.component === 'travel_artifact'
}

const readItemText = (item: RunTimelineItem): string => {
  if (typeof item.content === 'string') return item.content
  if (isRecord(item.content) && typeof item.content.text === 'string') return item.content.text
  return ''
}

const readProgressStatus = (value: unknown): RunProgressStatus | undefined => {
  if (value === 'started' || value === 'updated' || value === 'completed' || value === 'failed') {
    return value
  }

  return undefined
}

const readNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

const progressEntryFromRecord = (
  value: Record<string, unknown>,
  item: RunTimelineItem,
  fallbackSeq: number,
  fallbackCreatedAt: string
): MessageRunProgress['entries'][number] => ({
  runId: typeof value.runId === 'string' ? value.runId : item.runId,
  seq: readNumber(value.seq) ?? fallbackSeq,
  phase: typeof value.phase === 'string' ? value.phase : item.phase,
  message: typeof value.message === 'string' ? value.message : undefined,
  status: readProgressStatus(value.status),
  createdAt:
    typeof value.createdAt === 'string'
      ? value.createdAt
      : typeof value.created_at === 'string'
        ? value.created_at
        : fallbackCreatedAt,
  items: Array.isArray(value.items)
    ? (value.items as MessageRunProgress['entries'][number]['items'])
    : undefined,
  metrics: isRecord(value.metrics)
    ? (value.metrics as MessageRunProgress['entries'][number]['metrics'])
    : undefined,
})

const progressFromRunItem = (item: RunTimelineItem): MessageRunProgress | null => {
  if (!isRecord(item.content)) return null

  const createdAt = item.createdAt ?? new Date().toISOString()
  const history = Array.isArray(item.content.history)
    ? item.content.history
        .filter(isRecord)
        .map((entry, index) => progressEntryFromRecord(entry, item, index + 1, createdAt))
    : []

  const entries =
    history.length > 0
      ? history.sort((a, b) => a.seq - b.seq)
      : [
          progressEntryFromRecord(
            isRecord(item.content.current) ? item.content.current : item.content,
            item,
            item.seq,
            createdAt
          ),
        ]
  const timestamps = entries
    .map(entry => entry.createdAt)
    .filter((value): value is string => Boolean(value))

  return {
    runId: item.runId,
    startedAt: timestamps[0] ?? createdAt,
    updatedAt: item.updatedAt ?? timestamps.at(-1) ?? createdAt,
    entries,
  }
}

function AssistantRunItems({ message }: { message: Message }) {
  const orderedItems = [...(message.items ?? [])].sort((a, b) => a.seq - b.seq)

  return (
    <div className="flex w-full flex-col gap-2">
      {orderedItems.map(item => {
        if (item.type === 'progress') {
          const progress = progressFromRunItem(item)
          return progress ? (
            <RunProgressTimeline key={item.id} progress={progress} status={message.status} />
          ) : null
        }

        if (item.type === 'artifact' && isRecord(item.content)) {
          return (
            <div key={item.id} className="w-full">
              {CustomAssistantMessage({ ...message, content: item.content })}
            </div>
          )
        }

        if (item.type === 'assistant_text') {
          const text = readItemText(item)
          if (!text) return null

          return (
            <div key={item.id} className="px-4 py-2.5">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {text}
              </ReactMarkdown>
            </div>
          )
        }

        if (item.type === 'error') {
          const text = readItemText(item) || 'The assistant run failed.'
          return (
            <div
              key={item.id}
              className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-sm"
            >
              {text}
            </div>
          )
        }

        return null
      })}
    </div>
  )
}

const MessageList = React.memo(({ messages, loading, chatId }: MessageListProps) => {
  const isMobile = useIsMobile()
  const shouldAutoScrollRef = useRef(true)
  const pendingInitialSnapChatIdRef = useRef<string | undefined>(chatId)
  const resolveScrollRoot = useThreadScrollRootResolver()
  const t = useTranslations('chat.messageList')
  const { resumeFromMessage, retryFromMessage, canResumeMessage, canRetryMessage, isBusy } =
    useChatRun()

  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null)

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
      if (isMobile) setSnackbarMessage(t('copied'))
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
          const isLastMessage = index === messages.length - 1
          const isUser = msg.role === 'user'
          const isAssistant = msg.role === 'assistant'
          const showResumeAction = isAssistant && msg.status === MessageStatus.INCOMPLETE
          const showRetryAction = isAssistant && msg.status === MessageStatus.ERROR
          const canResume = showResumeAction && canResumeMessage(msg.id) && !isBusy
          const canRetry = showRetryAction && canRetryMessage(msg.id) && !isBusy
          const isTravelArtifact = isTravelArtifactMessage(msg)
          const hasRunItems = isAssistant && Boolean(msg.items?.length)
          const hasRunProgress = isAssistant && Boolean(msg.runProgress)

          return (
            <div key={key} className="w-full">
              <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={cn(
                    'flex flex-col',
                    isUser && 'group/user-message',
                    isAssistant && 'group/assistant-message'
                  )}
                  style={{
                    maxWidth: isUser ? '70%' : '100%',
                    width: isUser ? 'auto' : '100%',
                  }}
                >
                  <div
                    className={cn(
                      'text-foreground rounded-2xl [overflow-wrap:anywhere] break-words whitespace-normal',
                      isTravelArtifact || hasRunProgress || hasRunItems ? 'px-0 py-0' : 'px-4 py-2',
                      isUser ? 'bg-accent rounded-4xl' : 'bg-transparent'
                    )}
                  >
                    {isAssistant && hasRunItems && <AssistantRunItems message={msg} />}

                    {isAssistant && !hasRunItems && msg.runProgress && (
                      <RunProgressTimeline progress={msg.runProgress} status={msg.status} />
                    )}

                    {isAssistant &&
                      !hasRunItems &&
                      !msg.runProgress &&
                      msg.streamStatus &&
                      !msg.content && (
                        <StatusIndicator
                          status={msg.streamStatus.status}
                          message={msg.streamStatus.message}
                        />
                      )}

                    {!hasRunItems &&
                      msg.content &&
                      typeof msg.content === 'object' &&
                      msg.content !== null &&
                      CustomAssistantMessage(msg)}
                    {!hasRunItems && msg.content && typeof msg.content === 'string' && (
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
                      <Tooltip open={isMobile ? false : undefined}>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleCopy(msg)}
                            aria-label={t('copy')}
                            className="text-muted-foreground hover:text-muted-foreground focus-visible:text-foreground sm:hover:bg-accent size-10 touch-manipulation rounded-full hover:bg-transparent sm:size-7"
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
                  {isAssistant &&
                    msg.runId &&
                    msg.runStatus === 'COMPLETED' &&
                    msg.status === MessageStatus.COMPLETED && (
                      <RunFeedbackActions
                        runId={msg.runId}
                        items={msg.items}
                        initialFeedback={msg.feedback}
                        alwaysVisible={isLastMessage}
                      />
                    )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {isMobile && (
        <CenteredSnackbar message={snackbarMessage} onClose={() => setSnackbarMessage(null)} />
      )}
    </div>
  )
})

MessageList.displayName = 'MessageList'

export default MessageList
