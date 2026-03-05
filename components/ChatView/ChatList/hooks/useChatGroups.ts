import { useMemo } from 'react'
import { Chat } from '@/types/chat'
import { getDateCategory } from '@/utils/dateHelpers'

interface MonthlyGroup {
  monthKey: string // Format: YYYY-MM (e.g., "2025-11")
  chats: Chat[]
}

interface UseChatGroupsReturn {
  pinnedChats: Chat[]
  todayChats: Chat[]
  yesterdayChats: Chat[]
  last7DaysChats: Chat[]
  last30DaysChats: Chat[]
  monthlyGroups: MonthlyGroup[] // Sorted by month descending
}

/**
 * Custom hook to group chats by pin status and date
 * Pinned chats appear first, then unpinned chats grouped by date
 * Chats older than 30 days are grouped by month (YYYY-MM)
 */
export const useChatGroups = (chats: Chat[]): UseChatGroupsReturn => {
  return useMemo(() => {
    const getChatDate = (chat: Chat) => chat.lastActivityAt ?? chat.createdAt

    // Separate pinned chats
    const pinned = chats
      .filter(c => c.isPinned)
      .toSorted((c1, c2) => new Date(getChatDate(c2)).getTime() - new Date(getChatDate(c1)).getTime())

    // Categorize unpinned chats by date
    const unpinned = chats.filter(c => !c.isPinned)
    const categorized: Record<string, Chat[]> = {
      today: [],
      yesterday: [],
      last7Days: [],
      last30Days: [],
    }
    const monthlyMap = new Map<string, Chat[]>()

    for (const chat of unpinned) {
      const category = getDateCategory(getChatDate(chat))

      // Fixed categories (today, yesterday, last7Days, last30Days)
      if (category in categorized) {
        categorized[category].push(chat)
      } else {
        // Monthly category (format: YYYY-MM)
        if (!monthlyMap.has(category)) {
          monthlyMap.set(category, [])
        }
        monthlyMap.get(category)!.push(chat)
      }
    }

    // Sort each category by recency (most recent first)
    const sortByDate = (a: Chat, b: Chat) =>
      new Date(getChatDate(b)).getTime() - new Date(getChatDate(a)).getTime()

    // Convert monthly map to sorted array
    const monthlyGroups: MonthlyGroup[] = Array.from(monthlyMap.entries())
      .map(([monthKey, chats]) => ({
        monthKey,
        chats: chats.toSorted(sortByDate),
      }))
      .toSorted((a, b) => b.monthKey.localeCompare(a.monthKey)) // Sort months descending (2025-11, 2025-10, ...)

    return {
      pinnedChats: pinned,
      todayChats: categorized.today.toSorted(sortByDate),
      yesterdayChats: categorized.yesterday.toSorted(sortByDate),
      last7DaysChats: categorized.last7Days.toSorted(sortByDate),
      last30DaysChats: categorized.last30Days.toSorted(sortByDate),
      monthlyGroups,
    }
  }, [chats])
}
