import { format } from 'date-fns'
import type { RoomOccupancyConfig } from '@/types/general'
import type { DateRange, WidgetSize } from '../types'

type FormatSize = Exclude<WidgetSize, 'mobile-compact'>

/**
 * Format date range for display based on size variant
 */
export function getDateRangeText(
  dateRange: DateRange,
  size: FormatSize = 'large',
  fallback = 'Select dates'
): string {
  if (!dateRange.checkIn || !dateRange.checkOut) {
    return size === 'compact' ? 'Dates' : fallback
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
  size: FormatSize = 'large'
): string {
  const { total, rooms } = getTotalGuests(occupancy)

  if (size === 'compact') {
    return `${rooms}R, ${total}G`
  }

  const roomText = rooms === 1 ? 'room' : 'rooms'
  const guestText = total === 1 ? 'guest' : 'guests'
  return `${rooms} ${roomText}, ${total} ${guestText}`
}

/**
 * Format occupancy showing only guests (for compact button)
 */
export function getGuestsOnlyText(occupancy: RoomOccupancyConfig): string {
  const { total } = getTotalGuests(occupancy)
  const guestText = total === 1 ? 'guest' : 'guests'
  return `${total} ${guestText}`
}
