/**
 * React Query hook for fetching room availability
 */

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  type HotelIdentifier,
  getRoomAvailability,
  parseRoomAvailabilityError,
  RoomAvailabilityError,
} from '@/lib/api/hotels'
import type { RateDto, RoomAvailabilityDto } from '@/types/RoomAvailabilityDto'
import type { RoomOccupancyConfig } from '@/types/general'
import { DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'
import { useCurrencyStore } from '@/lib/stores/currency-store'

interface UseRoomAvailabilityArgs {
  hotelId: HotelIdentifier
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
  const applyResolvedCurrency = useCurrencyStore(state => state.applyResolvedCurrency)
  const requestSignature = useMemo(
    () => JSON.stringify({ hotelId, checkIn, checkOut, guestsConfig, searchId }),
    [checkIn, checkOut, guestsConfig, hotelId, searchId]
  )
  const [hydrationSnapshot] = useState(() => ({
    requestSignature,
    currencyRevision,
  }))
  const shouldUseInitialData = Boolean(
    initialData &&
      hydrationSnapshot.requestSignature === requestSignature &&
      hydrationSnapshot.currencyRevision === currencyRevision
  )

  const queryKey = [
    'room-availability',
    hotelId,
    checkIn,
    checkOut,
    guestsConfig,
    searchId,
    currencyRevision,
  ]

  const query = useQuery<RoomAvailabilityDto, RoomAvailabilityError>({
    queryKey,
    queryFn: async () => {
      try {
        return await getRoomAvailability({
          hotelId,
          checkIn,
          checkOut,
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
      enabled && Boolean(checkIn) && Boolean(checkOut) && String(hotelId).length > 0,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      return error.canRetry && failureCount < 2
    },
  })

  useEffect(() => {
    applyResolvedCurrency(query.data?.effectiveCurrency)
  }, [applyResolvedCurrency, query.data?.effectiveCurrency])

  const retry = () => {
    queryClient.invalidateQueries({ queryKey })
  }

  return {
    ...query,
    retry,
  }
}

export function getLowestPrice(roomsData?: RoomAvailabilityDto | null): number | null {
  if (!roomsData?.rooms?.length) return null

  let lowestPrice: number | null = null
  for (const room of roomsData.rooms) {
    const rates: RateDto[] = room.rates ?? [room]
    for (const rate of rates) {
      const price = Number(rate.price?.amount)
      if (!Number.isFinite(price)) {
        continue
      }

      if (lowestPrice === null || price < lowestPrice) {
        lowestPrice = price
      }
    }
  }

  return lowestPrice
}
