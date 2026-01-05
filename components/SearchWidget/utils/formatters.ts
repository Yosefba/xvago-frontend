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
  compactFallback?: string
): string {
  if (!dateRange.checkIn || !dateRange.checkOut) {
    return size === 'compact' ? (compactFallback ?? 'Dates') : (fallback ?? 'Select dates')
  }
  if (size === 'compact') {
    return `${format(dateRange.checkIn, 'MM/dd')} - ${format(dateRange.checkOut, 'MM/dd')}`
  }
  return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d')}`
}

/**
 * Format date range with year for longer displays (mobile dialogs)
 */
export function getDateRangeTextWithYear(
  dateRange: DateRange,
  fallback = 'Select dates'
): string {
  if (!dateRange.checkIn || !dateRange.checkOut) {
    return fallback
  }
  return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d, yyyy')}`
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
