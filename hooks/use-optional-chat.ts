import { useContext } from 'react'
import { ChatListContext } from '@/contexts/ChatListContext'

/**
 * Hook that safely accesses chat context when it might not be available.
 * Used in components that can work both with and without ChatListProvider.
 *
 * @returns An object with optional chat context methods, or undefined values if context is not available
 */
export function useOptionalChat() {
  const ctx = useContext(ChatListContext)

  if (!ctx) {
    return {
      deselectChat: undefined,
      selectChat: undefined,
      selectedChat: undefined,
      chats: undefined,
    }
  }

  return {
    deselectChat: ctx.deselectChat,
    selectChat: ctx.selectChat,
    selectedChat: ctx.selectedChat,
    chats: ctx.chats,
  }
}
