'use client'

import { AnimatePresence } from 'framer-motion'
import { useChat } from '../../contexts/ChatContext'
import MessageList from '../ChatInterface/MessageList'
import { useChatHistory } from '../../hooks/useChatHistory'
import { WelcomeMessage } from './WelcomeMessage'

export const ChatView = () => {
  const { messages } = useChat()

  useChatHistory()

  const isEmpty = messages.length === 0

  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <AnimatePresence mode="wait">
        {isEmpty ? (
          <WelcomeMessage key="welcome" />
        ) : (
          <div key="messages" className="flex flex-1 flex-col pb-[180px]">
            <MessageList messages={messages} loading={false} />
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
