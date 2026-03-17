'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { useChatList } from '@/contexts/ChatListContext'
import { Chat } from '@/types/chat'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getDirection } from '@/i18n/shared'

// Local components
import EmptyStateComponent from './EmptyStateComponent'
import { ChatListSkeleton } from './ChatListSkeleton'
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
  const dir = getDirection(locale)
  const { chats, loadingChats, selectedChat, selectChat } = useChatList()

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

  // Scroll shadow state
  const [showTopShadow, setShowTopShadow] = useState(false)
  const [showBottomShadow, setShowBottomShadow] = useState(false)

  // Sentinels to detect scroll position
  const topSentinelRef = useRef<HTMLDivElement>(null)
  const bottomSentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.target === topSentinelRef.current) {
            // If top sentinel is visible, we are at the top -> hide top shadow
            setShowTopShadow(!entry.isIntersecting)
          } else if (entry.target === bottomSentinelRef.current) {
            // If bottom sentinel is visible, we are at the bottom -> hide bottom shadow
            setShowBottomShadow(!entry.isIntersecting)
          }
        })
      },
      {
        root: null, // Use the viewport
        threshold: 0.1, // Trigger as soon as even a pixel is visible/invisible
      }
    )

    const topEl = topSentinelRef.current
    const bottomEl = bottomSentinelRef.current

    if (topEl) observer.observe(topEl)
    if (bottomEl) observer.observe(bottomEl)

    return () => observer.disconnect()
  }, [chats.length]) // Re-bind if chat list structure changes (though refs persist)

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
        className="relative flex min-h-0 w-full flex-1 flex-col overflow-visible rounded-none bg-inherit shadow-none"
        aria-busy={loadingChats}
      >
        {/* Top Scroll Shadow */}
        <div
          className={cn(
            'from-sidebar/95 via-sidebar/60 pointer-events-none absolute inset-x-0 top-0 z-10 h-10 w-full bg-gradient-to-b to-transparent transition-all duration-300 ease-in-out',
            showTopShadow ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
          )}
          aria-hidden="true"
        />

        <ScrollArea dir={dir} className="-me-3 flex flex-1 flex-col overflow-y-hidden pe-3 md:-me-1">
          {/* Top Sentinel - Detects when we are at the top */}
          <div ref={topSentinelRef} className="h-px w-full flex-none opacity-0" />

          {loadingChats ? (
            <ChatListSkeleton />
          ) : chats.length > 0 ? (
            <div className="min-h-0 flex-1 py-1">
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
            </div>
          ) : (
            <EmptyStateComponent />
          )}

          {/* Bottom Sentinel - Detects when we are at the bottom */}
          <div ref={bottomSentinelRef} className="h-px w-full flex-none opacity-0" />
        </ScrollArea>

        {/* Bottom Scroll Shadow */}
        <div
          className={cn(
            'from-sidebar/95 via-sidebar/60 pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 w-full bg-gradient-to-t to-transparent transition-all duration-300 ease-in-out',
            showBottomShadow ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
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
