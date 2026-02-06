'use client'

import { memo } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence } from 'framer-motion'
import { useChatThread } from '../../contexts/ChatThreadContext'
import MessageList from '../ChatInterface/MessageList'
import { useChatHistory } from '../../hooks/useChatHistory'

// Lazy-load WelcomeMessage to defer popular destinations fetch + animations
const WelcomeMessage = dynamic(
  () => import('./WelcomeMessage').then(mod => ({ default: mod.WelcomeMessage })),
  { ssr: false }
)

export const ChatView = memo(() => {
  const { messages } = useChatThread()

  useChatHistory()

  const isEmpty = messages.length === 0

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <AnimatePresence mode="wait">
        {isEmpty ? (
          <WelcomeMessage key="welcome" />
        ) : (
          <div key="messages" className="flex flex-1 flex-col">
            <MessageList messages={messages} loading={false} />
          </div>
        )}
      </AnimatePresence>
    </div>
  )
})

ChatView.displayName = 'ChatView'
