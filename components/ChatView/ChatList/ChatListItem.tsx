'use client'

import React, { useState, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { Chat } from '@/types/chat'
import { ChatItemMenu } from './components/ChatItemMenu'
import { cn } from '@/lib/utils'

interface ChatListItemProps {
  /** The chat to display */
  chat: Chat
  /** Whether this chat is currently selected */
  isSelected: boolean
  /** Callback when the chat is selected */
  onSelect: (chat: Chat) => void
  /** Callback when delete action is triggered */
  onDelete: (chat: Chat) => void
  /** Callback when rename action is triggered */
  onRename: (chat: Chat) => void
  /** Callback when pin action is triggered */
  onPin: (chat: Chat) => void
}

/**
 * Individual chat list item with hover effects and actions menu
 * Memoized for performance optimization
 */
const ChatListItemComponent: React.FC<ChatListItemProps> = ({
  chat,
  isSelected,
  onSelect,
  onDelete,
  onRename,
  onPin,
}) => {
  const t = useTranslations()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleChatRowClick = useCallback(() => {
    onSelect(chat)
  }, [chat, onSelect])

  const handleChatRowKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleChatRowClick()
      }
    },
    [handleChatRowClick]
  )

  const handleOpenMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsMenuOpen(true)
  }, [])

  const handleRename = useCallback(() => {
    setIsMenuOpen(false)
    onRename(chat)
  }, [chat, onRename])

  const handlePin = useCallback(() => {
    setIsMenuOpen(false)
    onPin(chat)
  }, [chat, onPin])

  const handleDelete = useCallback(() => {
    setIsMenuOpen(false)
    onDelete(chat)
  }, [chat, onDelete])

  return (
    <div
      key={chat.id}
      role="button"
      tabIndex={0}
      onClick={handleChatRowClick}
      onKeyDown={handleChatRowKeyDown}
      onContextMenu={handleOpenMenu}
      className={cn(
        'group/chat-item relative flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-start',
        'transition-all duration-200 ease-out',
        'hover:bg-accent/60',
        'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
        'select-none', // Prevent text selection on long-press
        isSelected && 'bg-accent/60'
      )}
    >
      {/* Text Content */}
      <div
        className={cn(
          'relative w-0 min-w-0 flex-1 overflow-hidden md:group-hover/chat-item:pe-7',
          (isSelected || isMenuOpen) && 'pe-7'
        )}
      >
        <p className="text-foreground truncate text-sm leading-tight font-medium">
          {chat.title || t('chatList.untitledChat')}
        </p>
      </div>

      {/* Context Menu */}
      <ChatItemMenu
        chat={chat}
        isOpen={isMenuOpen}
        onOpenChange={setIsMenuOpen}
        isSelected={isSelected}
        onRename={handleRename}
        onPin={handlePin}
        onDelete={handleDelete}
      />
    </div>
  )
}

/**
 * Memoized ChatListItem with custom comparison
 * Prevents unnecessary re-renders when chat data hasn't changed
 */
export const ChatListItem = React.memo(ChatListItemComponent, (prevProps, nextProps) => {
  // Compare all relevant props
  return (
    prevProps.chat.id === nextProps.chat.id &&
    prevProps.chat.title === nextProps.chat.title &&
    prevProps.chat.isPinned === nextProps.chat.isPinned &&
    prevProps.chat.lastActivityAt === nextProps.chat.lastActivityAt &&
    prevProps.isSelected === nextProps.isSelected
  )
})

ChatListItem.displayName = 'ChatListItem'
