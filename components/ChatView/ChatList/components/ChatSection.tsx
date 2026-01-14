'use client'

import { Chat } from '@/types/chat'
import { ChatListItem } from '../ChatListItem'

interface ChatSectionProps {
  title: string
  chats: Chat[]
  selectedChat: Chat | undefined
  onChatSelect: (chat: Chat) => void
  onDelete: (chat: Chat) => void
  onRename: (chat: Chat) => void
  onPin: (chat: Chat) => void
}

/**
 * Reusable section component for grouped chats
 */
export const ChatSection: React.FC<ChatSectionProps> = ({
  title,
  chats,
  selectedChat,
  onChatSelect,
  onDelete,
  onRename,
  onPin,
}) => (
  <div className="animate-in fade-in slide-in-from-top-1 duration-300">
    {/* Section header */}
    <h3 className="text-muted-foreground mb-2 px-3 pt-3 pb-1 text-xs font-semibold tracking-wide capitalize">
      {title}
    </h3>

    {/* Chat items */}
    <div className="space-y-0.5 px-0.5">
      {chats.map(chat => (
        <ChatListItem
          key={chat.id}
          chat={chat}
          isSelected={selectedChat?.id === chat.id}
          onSelect={onChatSelect}
          onDelete={onDelete}
          onRename={onRename}
          onPin={onPin}
        />
      ))}
    </div>
  </div>
)
