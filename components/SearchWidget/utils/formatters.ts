import { format } from 'date-fns'
import type { RoomOccupancyConfig } from '@/types/general'
import type { DateRange, WidgetSize } from '../types'

type FormatSize = Exclude<WidgetSize, 'mobile-compact'>

interface OccupancyTranslations {
  room: (count: number) => string
  guest: (count: number) => string
  roomsAbbr: string
  guestsAbbr: string
}

/**
 * Format date range for display based on size variant
 */
export function getDateRangeText(
  dateRange: DateRange,
  size: FormatSize = 'large',
  fallback?: string,
  compactFallback?: string,
  locale: string = 'en'
): string {
  if (!dateRange.checkIn || !dateRange.checkOut) {
    return size === 'compact' ? (compactFallback ?? 'Dates') : (fallback ?? 'Select dates')
  }

  const d1 = dateRange.checkIn
  const d2 = dateRange.checkOut

  if (size === 'compact') {
    const formatter = new Intl.DateTimeFormat(locale, {
      month: 'numeric',
      day: 'numeric',
    })
    return `${formatter.format(d1)} - ${formatter.format(d2)}`
  }

  const formatter = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
  })
  return `${formatter.format(d1)} - ${formatter.format(d2)}`
}

/**
 * Format date range with year for longer displays (mobile dialogs)
 */
export function getDateRangeTextWithYear(
  dateRange: DateRange,
  fallback = 'Select dates',
  locale: string = 'en'
): string {
  if (!dateRange.checkIn || !dateRange.checkOut) {
    return fallback
  }

  const d1 = dateRange.checkIn
  const d2 = dateRange.checkOut

  const f1 = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
  })
  const f2 = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return `${f1.format(d1)} - ${f2.format(d2)}`
}

/**
 * Calculate total guests from occupancy config
 */
export function getTotalGuests(occupancy: RoomOccupancyConfig): {
  adults: number
  children: number
  total: number
  rooms: number
} {
  const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0)
  const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0)
  return {
    adults: totalAdults,
    children: totalChildren,
    total: totalAdults + totalChildren,
    rooms: occupancy.length,
  }
}

/**
 * Format occupancy for display based on size variant
 */
export function getOccupancyText(
  occupancy: RoomOccupancyConfig,
  size: FormatSize = 'large',
  translations?: OccupancyTranslations
): string {
  const { total, rooms } = getTotalGuests(occupancy)

  if (size === 'compact') {
    const roomsAbbr = translations?.roomsAbbr ?? 'R'
    const guestsAbbr = translations?.guestsAbbr ?? 'G'
    return `${rooms}${roomsAbbr}, ${total}${guestsAbbr}`
  }

  const roomText = translations?.room(rooms) ?? (rooms === 1 ? 'room' : 'rooms')
  const guestText = translations?.guest(total) ?? (total === 1 ? 'guest' : 'guests')
  return `${rooms} ${roomText}, ${total} ${guestText}`
}

/**
 * Format occupancy showing only guests (for compact button)
 */
export function getGuestsOnlyText(
  occupancy: RoomOccupancyConfig,
  translations?: Pick<OccupancyTranslations, 'guest'>
): string {
  const { total } = getTotalGuests(occupancy)
  const guestText = translations?.guest(total) ?? (total === 1 ? 'guest' : 'guests')
  return `${total} ${guestText}`
}
