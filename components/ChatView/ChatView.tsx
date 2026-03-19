'use client'

import { memo } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useChatThread } from '../../contexts/ChatThreadContext'
import { useChatList } from '../../contexts/ChatListContext'
import MessageList from '../ChatInterface/MessageList'
import { HotelsDialogHost } from '../DialogButton/HotelsDialogHost'
import { useChatHistory } from '../../hooks/useChatHistory'
import type { PopularDestinationsResponse } from '@/lib/api/destinations'
import { Button } from '../ui/button'

const WelcomeMessage = dynamic(() =>
  import('./WelcomeMessage').then(mod => ({ default: mod.WelcomeMessage }))
)

interface ChatViewProps {
  initialPopularDestinations?: PopularDestinationsResponse | null
}

export const ChatView = memo(({ initialPopularDestinations }: ChatViewProps) => {
  const { messages } = useChatThread()
  const { chatId } = useChatList()
  const { loadingHistory, historyError, retry } = useChatHistory()
  const isEmpty = !loadingHistory && !historyError && messages.length === 0

  return (
    <div className={cn('relative flex min-h-0 flex-1 flex-col', isEmpty && 'md:flex-none')}>
      <AnimatePresence mode="wait">
        {isEmpty ? (
          <WelcomeMessage key="welcome" initialPopularDestinations={initialPopularDestinations} />
        ) : (
          <div key="messages" className="flex flex-1 flex-col">
            <MessageList messages={messages} loading={loadingHistory} chatId={chatId} />
            {historyError ? (
              <div className="mt-3 flex flex-col items-center gap-2 text-center">
                <div className="text-destructive text-sm">{historyError}</div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={retry}
                  disabled={loadingHistory}
                >
                  Retry
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </AnimatePresence>
      <HotelsDialogHost />
    </div>
  )
})

ChatView.displayName = 'ChatView'
