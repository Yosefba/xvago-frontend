'use client'

import { useChat } from '../../contexts/ChatContext'
import { MessageInput } from './MessageInput'
import MessageList from '../ChatInterface/MessageList'
import { useChatHistory } from '../../hooks/useChatHistory'

export const ChatView = () => {
  const { messages } = useChat()

  useChatHistory()

  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      {/* Message list container */}
      <div className="flex flex-1 flex-col pb-4">
        <MessageList messages={messages} loading={false} />
      </div>
      {/* Input area - transitions from middle to bottom */}
      <MessageInput />
    </div>
  )
}
