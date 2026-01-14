// utils/dateHelpers.ts
export function formatDate(dateString: string, locale = 'en-US'): string {
  const date = new Date(dateString)
  return date.toLocaleDateString(locale, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(dateString: string, locale = 'en-US'): string {
  const date = new Date(dateString)
  return date.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getDaysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1)
  const d2 = new Date(date2)
  const diffTime = Math.abs(d2.getTime() - d1.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

/**
 * Categorizes a date relative to today
 * Returns fixed categories for recent dates, month key (YYYY-MM) for older dates
 */
export function getDateCategory(dateString: string): string {
  const chatDate = new Date(dateString)
  const now = new Date()

  // Reset to start of day for accurate comparison
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const chatStart = new Date(chatDate.getFullYear(), chatDate.getMonth(), chatDate.getDate())

  const daysDiff = Math.floor((todayStart.getTime() - chatStart.getTime()) / (1000 * 60 * 60 * 24))

  if (daysDiff === 0) return 'today'
  if (daysDiff === 1) return 'yesterday'
  if (daysDiff <= 7) return 'last7Days'
  if (daysDiff <= 30) return 'last30Days'

  // For older dates, return YYYY-MM format (e.g., "2025-11")
  const year = chatDate.getFullYear()
  const month = String(chatDate.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

/**
 * Formats time for chat list (e.g., "2:30 PM")
 */
export function formatChatTime(dateString: string, locale = 'en-US'): string {
  const date = new Date(dateString)
  return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

/**
 * Formats month-year key as readable text (e.g., "November 2025")
 * @param monthKey Format: YYYY-MM (e.g., "2025-11")
 * @param locale The locale to use for formatting (e.g., 'en-US', 'he')
 */
export function formatMonthYear(monthKey: string, locale = 'en-US'): string {
  const [year, month] = monthKey.split('-')
  const date = new Date(Number(year), Number(month) - 1, 1)
  return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}
