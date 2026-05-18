'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { useChatList } from '@/contexts/ChatListContext'
import { Chat } from '@/types/chat'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getDirection } from '@/i18n/shared'
import { MessageSquare } from 'lucide-react'

// Local components
import { ChatListItem } from './ChatListItem'
import { ChatListSkeleton } from './ChatListSkeleton'
import { DeleteChatDialog, RenameChatDialog, ErrorSnackbar } from './components'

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

  const renderSection = (sectionKey: string, title: string, sectionChats: Chat[]) => (
    <div key={sectionKey} className="animate-in fade-in slide-in-from-top-1 duration-300">
      <h3 className="text-muted-foreground mb-2 px-3 pt-3 pb-1 text-xs font-semibold tracking-wide capitalize">
        {title}
      </h3>
      <div className="space-y-0.5 px-0.5">
        {sectionChats.map(chat => (
          <ChatListItem
            key={chat.id}
            chat={chat}
            isSelected={selectedChat?.id === chat.id}
            onSelect={handleChatSelect}
            onDelete={handleDeleteChat}
            onRename={handleRenameChat}
            onPin={handlePinChat}
          />
        ))}
      </div>
    </div>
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
            'from-background/95 via-background/60 pointer-events-none absolute inset-x-0 top-0 z-10 h-10 w-full bg-gradient-to-b to-transparent transition-all duration-300 ease-in-out',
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
              {pinnedChats.length > 0 && (
                renderSection('pinned', t('chatList.sections.pinned'), pinnedChats)
              )}

              {todayChats.length > 0 && (
                renderSection('today', t('chatList.sections.today'), todayChats)
              )}

              {yesterdayChats.length > 0 && (
                renderSection('yesterday', t('chatList.sections.yesterday'), yesterdayChats)
              )}

              {last7DaysChats.length > 0 && (
                renderSection('last7Days', t('chatList.sections.last7Days'), last7DaysChats)
              )}

              {last30DaysChats.length > 0 && (
                renderSection('last30Days', t('chatList.sections.last30Days'), last30DaysChats)
              )}

              {monthlyGroups.map(({ monthKey, chats: monthChats }) => (
                renderSection(monthKey, formatMonthYear(monthKey, locale), monthChats)
              ))}
            </div>
          ) : (
            <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
              <MessageSquare className="text-muted-foreground/40 mb-4 h-12 w-12" strokeWidth={1.5} />
              <h3 className="text-foreground/80 mb-1.5 text-sm font-medium">
                {t('chatList.emptyStateTitle')}
              </h3>
              <p className="text-muted-foreground text-xs">
                {t('chatList.emptyStateDescription')}
              </p>
            </div>
          )}

          {/* Bottom Sentinel - Detects when we are at the bottom */}
          <div ref={bottomSentinelRef} className="h-px w-full flex-none opacity-0" />
        </ScrollArea>

        {/* Bottom Scroll Shadow */}
        <div
          className={cn(
            'from-background/95 via-background/60 pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 w-full bg-gradient-to-t to-transparent transition-all duration-300 ease-in-out',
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
