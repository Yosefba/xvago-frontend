/**
 * React Query hook for fetching hotel page data
 */

import { useQuery } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import { getHotelPage, HotelPageDto } from '@/lib/api/hotels'
import type { RoomOccupancyConfig } from '@/types/general'
import { DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'

interface UseHotelPageArgs {
  hotelId: number
  checkIn?: string
  checkOut?: string
  guests?: RoomOccupancyConfig
  initialData?: HotelPageDto
  enabled?: boolean
}

export function useHotelPage({
  hotelId,
  checkIn,
  checkOut,
  guests,
  initialData,
  enabled = true,
}: UseHotelPageArgs) {
  const locale = useLocale()
  const guestsConfig = guests ?? DEFAULT_OCCUPANCY

  return useQuery({
    queryKey: ['hotel-page', hotelId, checkIn, checkOut, guestsConfig],
    queryFn: () =>
      getHotelPage({
        hid: hotelId,
        checkin: checkIn,
        checkout: checkOut,
        guests: guestsConfig,
        locale,
      }),
    initialData,
    enabled: enabled && !Number.isNaN(hotelId) && hotelId > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}
