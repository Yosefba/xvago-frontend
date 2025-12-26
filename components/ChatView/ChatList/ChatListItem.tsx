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

  const formatDate = useCallback((dateString?: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }, [])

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
        'group relative flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left',
        'transition-all duration-200 ease-in-out',
        'hover:bg-accent hover:scale-[1.01]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        isSelected && 'bg-accent'
      )}
    >
      {/* Text Content */}
      <div className="w-0 min-w-0 flex-1 overflow-hidden">
        <p className="text-secondary-foreground truncate text-sm font-medium">
          {chat.title || t('chatList.untitledChat')}
        </p>
        <p className="text-muted-foreground text-xs">{formatDate(chat.finishedAt)}</p>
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
export const ChatListItem = React.memo(
  ChatListItemComponent,
  (prevProps, nextProps) => {
    // Compare all relevant props
    return (
      prevProps.chat.id === nextProps.chat.id &&
      prevProps.chat.title === nextProps.chat.title &&
      prevProps.chat.isPinned === nextProps.chat.isPinned &&
      prevProps.chat.finishedAt === nextProps.chat.finishedAt &&
      prevProps.isSelected === nextProps.isSelected
    )
  }
)

ChatListItem.displayName = 'ChatListItem'
