/**
 * React Query hook for fetching room availability
 */

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import {
  getRoomAvailability,
  parseRoomAvailabilityError,
  RoomAvailabilityError,
} from '@/lib/api/hotels'
import type { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto'
import type { RoomOccupancyConfig } from '@/types/general'
import { DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'
import type { SupportedCurrency } from '@/lib/currency/constants'

interface UseRoomAvailabilityArgs {
  hotelId: number
  checkIn: string
  checkOut: string
  guests?: RoomOccupancyConfig
  searchId?: string
  currency?: SupportedCurrency
  initialData?: RoomAvailabilityDto
  enabled?: boolean
}

export function useRoomAvailability({
  hotelId,
  checkIn,
  checkOut,
  guests,
  searchId,
  currency,
  initialData,
  enabled = true,
}: UseRoomAvailabilityArgs) {
  const queryClient = useQueryClient()
  const locale = useLocale()
  const guestsConfig = guests ?? DEFAULT_OCCUPANCY

  const queryKey = ['room-availability', hotelId, checkIn, checkOut, guestsConfig, searchId, currency]

  const query = useQuery<RoomAvailabilityDto, RoomAvailabilityError>({
    queryKey,
    queryFn: async () => {
      try {
        return await getRoomAvailability({
          hid: hotelId,
          checkin: checkIn,
          checkout: checkOut,
          guests: guestsConfig,
          searchId,
          currency,
          locale,
        })
      } catch (error) {
        throw parseRoomAvailabilityError(error)
      }
    },
    initialData,
    enabled:
      enabled && Boolean(checkIn) && Boolean(checkOut) && !Number.isNaN(hotelId) && hotelId > 0,
    staleTime: 2 * 60 * 1000, // 2 minutes (rooms change frequently)
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Only retry for retriable errors
      return error.canRetry && failureCount < 2
    },
  })

  const retry = () => {
    queryClient.invalidateQueries({ queryKey })
  }

  return {
    ...query,
    retry,
  }
}

/**
 * Get the lowest price from room availability data
 */
export function getLowestPrice(roomsData?: RoomAvailabilityDto | null): number | null {
  if (!roomsData?.roomsAvailable?.length) return null

  let lowestPrice: number | null = null
  for (const room of roomsData.roomsAvailable) {
    for (const rate of room.rates) {
      const price = Number.parseFloat(rate.net)
      if (lowestPrice === null || price < lowestPrice) {
        lowestPrice = price
      }
    }
  }

  return lowestPrice
}
