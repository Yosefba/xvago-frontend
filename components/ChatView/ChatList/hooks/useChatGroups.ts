import { useMemo } from 'react'
import { Chat } from '@/types/chat'

interface UseChatGroupsReturn {
  pinnedChats: Chat[]
  unpinnedChats: Chat[]
}

/**
 * Custom hook to sort chats into pinned and unpinned groups
 * Both groups are sorted by finishedAt date (most recent first)
 */
export const useChatGroups = (chats: Chat[]): UseChatGroupsReturn => {
  const { pinnedChats, unpinnedChats } = useMemo(() => {
    const pinned = chats
      .filter(c => c.isPinned)
      .toSorted((c1, c2) => new Date(c2.finishedAt).getTime() - new Date(c1.finishedAt).getTime())

    const unpinned = chats
      .filter(c => !c.isPinned)
      .toSorted((c1, c2) => new Date(c2.finishedAt).getTime() - new Date(c1.finishedAt).getTime())

    return { pinnedChats: pinned, unpinnedChats: unpinned }
  }, [chats])

  return { pinnedChats, unpinnedChats }
}
