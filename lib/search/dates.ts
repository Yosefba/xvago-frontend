/**
 * Date utilities for search functionality
 * Centralized date parsing, formatting, and validation
 */

export interface DateRange {
  checkIn: Date | null
  checkOut: Date | null
}

export interface ValidDateRange {
  checkIn: Date
  checkOut: Date
}

const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * Get today's date at midnight
 */
export const getDefaultCheckIn = (): Date => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

/**
 * Get tomorrow's date at midnight (or next day from provided date)
 */
export const getDefaultCheckOut = (fromDate?: Date): Date => {
  const base = fromDate ? new Date(fromDate) : new Date()
  const tomorrow = new Date(base)
  tomorrow.setDate(base.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  return tomorrow
}

/**
 * Parse a date string into a Date object
 * Returns null for invalid or empty strings
 */
export const parseDate = (value: string | null | undefined): Date | null => {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null

  const localDateMatch = LOCAL_DATE_PATTERN.exec(trimmed)
  if (localDateMatch) {
    const [, yearText, monthText, dayText] = localDateMatch
    const year = Number.parseInt(yearText, 10)
    const month = Number.parseInt(monthText, 10)
    const day = Number.parseInt(dayText, 10)
    const parsedLocalDate = new Date(year, month - 1, day)
    parsedLocalDate.setHours(0, 0, 0, 0)

    if (
      parsedLocalDate.getFullYear() !== year ||
      parsedLocalDate.getMonth() !== month - 1 ||
      parsedLocalDate.getDate() !== day
    ) {
      return null
    }

    return parsedLocalDate
  }

  const parsed = new Date(trimmed)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

/**
 * Format a Date object to YYYY-MM-DD string
 */
export const formatDate = (date: Date | null): string => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Ensure a valid date range with sensible defaults
 * - If checkIn is null, defaults to today
 * - If checkOut is null or <= checkIn, defaults to checkIn + 1 day
 */
export const ensureValidDateRange = (
  checkIn: Date | null,
  checkOut: Date | null
): ValidDateRange => {
  const safeCheckIn = checkIn ?? getDefaultCheckIn()
  const nextDay = getDefaultCheckOut(safeCheckIn)
  const safeCheckOut = checkOut && checkOut > safeCheckIn ? checkOut : nextDay
  return { checkIn: safeCheckIn, checkOut: safeCheckOut }
}

/**
 * Calculate the number of nights between two dates
 */
export const calculateNights = (checkIn: Date | string, checkOut: Date | string): number => {
  const inDate = typeof checkIn === 'string' ? new Date(checkIn) : checkIn
  const outDate = typeof checkOut === 'string' ? new Date(checkOut) : checkOut
  return Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24))
}

/**
 * Parse date range from URL search params
 */
export const parseDateRangeFromParams = (
  rawCheckIn: string | null | undefined,
  rawCheckOut: string | null | undefined
): ValidDateRange => {
  return ensureValidDateRange(parseDate(rawCheckIn), parseDate(rawCheckOut))
}

export const getCalendarAnchorMonth = (
  checkIn: Date | null,
  checkOut: Date | null,
  fallbackDate: Date = new Date()
): Date => {
  const sourceDate = checkIn ?? checkOut ?? fallbackDate
  return new Date(sourceDate.getFullYear(), sourceDate.getMonth(), 1)
}
