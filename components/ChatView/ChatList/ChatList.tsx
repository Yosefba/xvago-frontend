'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { useChatList } from '@/contexts/ChatListContext'
import { Chat } from '@/types/chat'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'

// Local components
import EmptyStateComponent from './EmptyStateComponent'
import { ChatSection, DeleteChatDialog, RenameChatDialog, ErrorSnackbar } from './components'

// Custom hooks
import { useChatGroups, useChatActions } from './hooks'

// Utils
import { formatMonthYear } from '@/utils/dateHelpers'

interface ChatListProps {
  /** Callback when a chat is selected */
  onChatSelect?: () => void
}

/**
 * Chat list component with pinned and unpinned sections
 * Displays all user chats with actions (rename, pin, delete)
 */
export const ChatList: React.FC<ChatListProps> = ({ onChatSelect }) => {
  const t = useTranslations()
  const locale = useLocale()
  const { chats, selectedChat, selectChat } = useChatList()

  // Custom hooks for chat management
  const {
    pinnedChats,
    todayChats,
    yesterdayChats,
    last7DaysChats,
    last30DaysChats,
    monthlyGroups,
  } = useChatGroups(chats)
  const {
    // Delete
    deleteConfirmOpen,
    chatToDelete,
    handleDeleteChat,
    confirmDelete,
    cancelDelete,

    // Rename
    renameDialogOpen,
    chatToRename,
    handleRenameChat,
    confirmRename,
    cancelRename,

    // Pin
    handlePinChat,

    // Error
    error,
    showErrorSnack,
    hideError,
  } = useChatActions()

  // Scroll shadow state - computed based on chats length and scroll position
  const [showBottomShadow, setShowBottomShadow] = useState(() => chats.length > 0)
  const scrollViewportRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)

  // Find viewport element on mount and when chats change
  useEffect(() => {
    const scrollArea = scrollViewportRef.current?.closest('[data-slot="scroll-area"]')
    viewportRef.current = scrollArea?.querySelector(
      '[data-slot="scroll-area-viewport"]'
    ) as HTMLDivElement | null
  }, [chats.length])

  // Scroll detection - subscribe to scroll events
  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const computeShadowState = (): boolean => {
      if (chats.length === 0) return false
      const { scrollTop, scrollHeight, clientHeight } = viewport
      const hasScroll = scrollHeight > clientHeight
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 10
      return hasScroll && !isAtBottom
    }

    const handleScroll = () => {
      const shouldShow = computeShadowState()
      setShowBottomShadow(prev => (prev !== shouldShow ? shouldShow : prev))
    }

    // Use requestAnimationFrame for initial state to avoid synchronous setState in effect
    const rafId = requestAnimationFrame(handleScroll)

    viewport.addEventListener('scroll', handleScroll)
    return () => {
      cancelAnimationFrame(rafId)
      viewport.removeEventListener('scroll', handleScroll)
    }
  }, [chats.length])

  // Chat selection handler
  const handleChatSelect = useCallback(
    (chat: Chat) => {
      selectChat(chat)
      onChatSelect?.()
    },
    [selectChat, onChatSelect]
  )

  return (
    <>
      <div
        ref={scrollViewportRef}
        className="relative flex min-h-0 w-full flex-1 flex-col overflow-visible rounded-none bg-inherit shadow-none"
      >
        <ScrollArea className="-mr-3 flex flex-1 flex-col overflow-y-hidden pr-3 md:-me-1">
          {chats.length > 0 ? (
            <>
              {/* Pinned Section */}
              {pinnedChats.length > 0 && (
                <ChatSection
                  title={t('chatList.sections.pinned')}
                  chats={pinnedChats}
                  selectedChat={selectedChat}
                  onChatSelect={handleChatSelect}
                  onDelete={handleDeleteChat}
                  onRename={handleRenameChat}
                  onPin={handlePinChat}
                />
              )}

              {/* Today */}
              {todayChats.length > 0 && (
                <ChatSection
                  title={t('chatList.sections.today')}
                  chats={todayChats}
                  selectedChat={selectedChat}
                  onChatSelect={handleChatSelect}
                  onDelete={handleDeleteChat}
                  onRename={handleRenameChat}
                  onPin={handlePinChat}
                />
              )}

              {/* Yesterday */}
              {yesterdayChats.length > 0 && (
                <ChatSection
                  title={t('chatList.sections.yesterday')}
                  chats={yesterdayChats}
                  selectedChat={selectedChat}
                  onChatSelect={handleChatSelect}
                  onDelete={handleDeleteChat}
                  onRename={handleRenameChat}
                  onPin={handlePinChat}
                />
              )}

              {/* Last 7 Days */}
              {last7DaysChats.length > 0 && (
                <ChatSection
                  title={t('chatList.sections.last7Days')}
                  chats={last7DaysChats}
                  selectedChat={selectedChat}
                  onChatSelect={handleChatSelect}
                  onDelete={handleDeleteChat}
                  onRename={handleRenameChat}
                  onPin={handlePinChat}
                />
              )}

              {/* Last 30 Days */}
              {last30DaysChats.length > 0 && (
                <ChatSection
                  title={t('chatList.sections.last30Days')}
                  chats={last30DaysChats}
                  selectedChat={selectedChat}
                  onChatSelect={handleChatSelect}
                  onDelete={handleDeleteChat}
                  onRename={handleRenameChat}
                  onPin={handlePinChat}
                />
              )}

              {/* Monthly Groups (dynamically rendered) */}
              {monthlyGroups.map(({ monthKey, chats: monthChats }) => (
                <ChatSection
                  key={monthKey}
                  title={formatMonthYear(monthKey, locale)}
                  chats={monthChats}
                  selectedChat={selectedChat}
                  onChatSelect={handleChatSelect}
                  onDelete={handleDeleteChat}
                  onRename={handleRenameChat}
                  onPin={handlePinChat}
                />
              ))}
            </>
          ) : (
            // Empty state
            <EmptyStateComponent />
          )}
        </ScrollArea>

        {/* Dynamic bottom scroll shadow */}
        <div
          className={cn(
            'from-background md:from-sidebar pointer-events-none absolute inset-x-2 bottom-0 z-10 h-16 bg-gradient-to-t to-transparent transition-opacity duration-300',
            showBottomShadow ? 'opacity-100' : 'opacity-0'
          )}
          aria-hidden="true"
        />
      </div>

      {/* Dialogs and notifications */}
      <ErrorSnackbar message={error} open={showErrorSnack} onClose={hideError} />

      <DeleteChatDialog
        open={deleteConfirmOpen}
        onOpenChange={open => (open ? null : cancelDelete())}
        chatTitle={chatToDelete?.title}
        onConfirm={confirmDelete}
      />

      <RenameChatDialog
        open={renameDialogOpen}
        onOpenChange={open => (open ? null : cancelRename())}
        initialTitle={chatToRename?.title || ''}
        onConfirm={confirmRename}
      />
    </>
  )
}
