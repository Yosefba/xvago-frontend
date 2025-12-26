import { useChat } from '@/contexts/ChatContext'

/**
 * Hook that safely accesses chat context when it might not be available.
 * Used in components that can work both with and without ChatProvider.
 *
 * @returns An object with optional chat context methods, or undefined values if context is not available
 */
export function useOptionalChat() {
  try {
    const chatContext = useChat()
    return {
      deselectChat: chatContext.deselectChat,
      selectChat: chatContext.selectChat,
      selectedChat: chatContext.selectedChat,
      chats: chatContext.chats,
    }
  } catch {
    // No ChatProvider in component tree
    return {
      deselectChat: undefined,
      selectChat: undefined,
      selectedChat: undefined,
      chats: undefined,
    }
  }
}
