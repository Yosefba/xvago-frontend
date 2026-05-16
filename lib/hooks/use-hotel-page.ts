/**
 * React Query hook for fetching hotel page data
 */

import { useQuery } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import { getHotelPage, HotelPageDto, type HotelIdentifier } from '@/lib/api/hotels'
import type { RoomOccupancyConfig } from '@/types/general'

interface UseHotelPageArgs {
  hotelId: HotelIdentifier
  checkIn?: string
  checkOut?: string
  guests?: RoomOccupancyConfig
  initialData?: HotelPageDto
  enabled?: boolean
}

export function useHotelPage({
  hotelId,
  initialData,
  enabled = true,
}: UseHotelPageArgs) {
  const locale = useLocale()
  return useQuery({
    queryKey: ['hotel-page', hotelId],
    queryFn: () =>
      getHotelPage({
        hotelId,
        locale,
      }),
    initialData,
    enabled: enabled && String(hotelId).length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}
