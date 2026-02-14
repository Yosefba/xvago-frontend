'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useRouter } from '@/i18n/routing'
import type { Message } from '../../types/chat'
import { CustomAssistantMessage } from './CustomAssistantMessage'
import { StatusIndicator } from './StatusIndicator'
import { markdownComponents } from './Markdown'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Check, Copy, MessageCirclePlus } from 'lucide-react'
import { useTranslations } from 'next-intl'

const SCROLL_SNAP_THRESHOLD_PX = 120

function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  let current = node?.parentElement ?? null

  while (current) {
    const { overflowY } = window.getComputedStyle(current)
    if (overflowY === 'auto' || overflowY === 'scroll') {
      return current
    }
    current = current.parentElement
  }

  return null
}

function isNearBottom(container: HTMLElement, threshold = SCROLL_SNAP_THRESHOLD_PX): boolean {
  const distanceToBottom = container.scrollHeight - container.scrollTop - container.clientHeight
  return distanceToBottom <= threshold
}

const MessageList = React.memo(
  ({ messages, loading }: { messages: Message[]; loading: boolean }) => {
    const endRef = useRef<HTMLDivElement>(null)
    const hasInitialScrollRef = useRef(false)
    const shouldAutoScrollRef = useRef(true)
    const router = useRouter()
    const t = useTranslations('chat.messageList')
    const tChatList = useTranslations('chatList')

    const [copiedId, setCopiedId] = useState<string | null>(null)

    useEffect(() => {
      const endElement = endRef.current
      if (!endElement) return

      const scrollContainer = getScrollParent(endElement)
      if (!scrollContainer) return

      const handleScroll = () => {
        shouldAutoScrollRef.current = isNearBottom(scrollContainer)
      }

      handleScroll()
      scrollContainer.addEventListener('scroll', handleScroll, { passive: true })

      return () => {
        scrollContainer.removeEventListener('scroll', handleScroll)
      }
    }, [])

    useEffect(() => {
      const endElement = endRef.current
      if (!endElement) return

      if (!hasInitialScrollRef.current) {
        hasInitialScrollRef.current = true
        endElement.scrollIntoView({ block: 'end' })
        return
      }

      if (shouldAutoScrollRef.current || loading) {
        endElement.scrollIntoView({ block: 'end' })
      }
    }, [messages, loading])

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
          className="flex w-full max-w-3xl grow flex-col gap-2 pb-4"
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
                      className={`text-foreground rounded-2xl px-4 py-2.5 break-words whitespace-pre-wrap [overflow-wrap:anywhere] ${msg.role === 'user' ? 'bg-primary/8 dark:bg-primary/20 border-primary/18 dark:border-primary/30 border shadow-[0_1px_2px_rgb(0_0_0_/_.06)] backdrop-blur-[1px]' : 'bg-transparent'}`}
                    >
                      {/* Show status indicator for streaming assistant messages */}
                      <AnimatePresence mode="wait">
                        {isAssistant && msg.streamStatus && !msg.content && (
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
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                          {msg.content}
                        </ReactMarkdown>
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
                              className="text-muted-foreground hover:text-foreground focus-visible:text-foreground size-7 rounded-full opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/user-message:opacity-100 [@media(hover:hover)]:group-focus-within/user-message:opacity-100"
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

          <div ref={endRef} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{
            opacity: messages?.length > 0 ? 1 : 0,
            scale: messages?.length > 0 ? 1 : 0.95,
          }}
          transition={{
            duration: messages?.length > 0 ? 0.6 : 0.1,
            ease: 'easeOut',
          }}
        >
          <Button
            onClick={() => router.push('/')}
            variant="secondary"
            size="sm"
            className="mb-4 h-9 rounded-xl border px-2 font-medium shadow-sm"
          >
            <MessageCirclePlus className="mr-1 h-4 w-4" />
            {tChatList('newChat')}
          </Button>
        </motion.div>
      </div>
    )
  }
)

MessageList.displayName = 'MessageList'

export default MessageList
