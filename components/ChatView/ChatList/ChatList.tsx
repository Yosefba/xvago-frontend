'use client'

import { useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useChat } from '@/contexts/ChatContext'
import { Chat } from '@/types/chat'
import { ScrollArea } from '@/components/ui/scroll-area'

// Local components
import { ChatListItem } from './ChatListItem'
import EmptyStateComponent from './EmptyStateComponent'
import { DeleteChatDialog, RenameChatDialog, ErrorSnackbar } from './components'

// Custom hooks
import { useChatGroups, useChatActions } from './hooks'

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
  const { chats, selectedChat, selectChat } = useChat()

  // Custom hooks for chat management
  const { pinnedChats, unpinnedChats } = useChatGroups(chats)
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
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-visible rounded-none bg-inherit shadow-none">
        <ScrollArea className="-mr-3 flex flex-1 flex-col overflow-y-hidden pr-3 md:-mr-2">
          {chats.length > 0 ? (
            <>
              {/* Pinned section */}
              {pinnedChats.length > 0 && (
                <div className="animate-in fade-in slide-in-from-top-1 duration-300">
                  <p className="text-muted-foreground block px-3 pt-1 text-[0.75rem] font-semibold tracking-wider">
                    {t('chatList.pinned')}
                  </p>
                  {pinnedChats.map(chat => (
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
              )}

              {/* Unpinned section */}
              {unpinnedChats.length > 0 && (
                <div className="animate-in fade-in slide-in-from-top-1 delay-50 duration-300">
                  {pinnedChats.length > 0 && (
                    <p className="text-muted-foreground block px-3 pt-1 text-[0.75rem] font-semibold tracking-wider">
                      {t('chatList.allChats')}
                    </p>
                  )}
                  {unpinnedChats.map(chat => (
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
              )}
            </>
          ) : (
            // Empty state
            <EmptyStateComponent />
          )}
        </ScrollArea>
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
