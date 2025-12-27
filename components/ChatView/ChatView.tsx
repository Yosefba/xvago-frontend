'use client'

import { useChat } from '../../contexts/ChatContext'
import MessageList from '../ChatInterface/MessageList'
import { useChatHistory } from '../../hooks/useChatHistory'

export const ChatView = () => {
  const { messages } = useChat()

  useChatHistory()

  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      {/* Message list container - MessageInput is rendered at layout level */}
      <div className="flex flex-1 flex-col pb-[180px]">
        <MessageList messages={messages} loading={false} />
      </div>
    </div>
  )
}
