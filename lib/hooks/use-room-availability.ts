/**
 * React Query hook for fetching room availability
 */

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  getRoomAvailability,
  parseRoomAvailabilityError,
  RoomAvailabilityError,
} from '@/lib/api/hotels'
import type { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto'
import type { RoomOccupancyConfig } from '@/types/general'
import { DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'
import { useAdoptCurrencyResolution } from '@/lib/hooks/use-adopt-currency-resolution'
import { useCurrencyStore } from '@/lib/stores/currency-store'

interface UseRoomAvailabilityArgs {
  hotelId: number
  checkIn: string
  checkOut: string
  guests?: RoomOccupancyConfig
  searchId?: string
  initialData?: RoomAvailabilityDto
  enabled?: boolean
}

export function useRoomAvailability({
  hotelId,
  checkIn,
  checkOut,
  guests,
  searchId,
  initialData,
  enabled = true,
}: UseRoomAvailabilityArgs) {
  const queryClient = useQueryClient()
  const locale = useLocale()
  const guestsConfig = guests ?? DEFAULT_OCCUPANCY
  const currencyRevision = useCurrencyStore(state => state.currencyRevision)
  const requestSignature = useMemo(
    () => JSON.stringify({ hotelId, checkIn, checkOut, guestsConfig, searchId }),
    [checkIn, checkOut, guestsConfig, hotelId, searchId]
  )
  // Prevent stale SSR room data from being reused after a currency-triggered refresh.
  const [hydrationSnapshot] = useState(() => ({
    requestSignature,
    currencyRevision,
  }))
  const shouldUseInitialData = Boolean(
    initialData &&
      hydrationSnapshot.requestSignature === requestSignature &&
      hydrationSnapshot.currencyRevision === currencyRevision
  )

  const queryKey = ['room-availability', hotelId, checkIn, checkOut, guestsConfig, searchId, currencyRevision]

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
          locale,
        })
      } catch (error) {
        throw parseRoomAvailabilityError(error)
      }
    },
    initialData: shouldUseInitialData ? initialData : undefined,
    enabled:
      enabled && Boolean(checkIn) && Boolean(checkOut) && !Number.isNaN(hotelId) && hotelId > 0,
    staleTime: 2 * 60 * 1000, // 2 minutes (rooms change frequently)
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Only retry for retriable errors
      return error.canRetry && failureCount < 2
    },
  })

  useAdoptCurrencyResolution({
    effectiveCurrency: query.data?.effectiveCurrency,
    currencySource: query.data?.currencySource,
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
