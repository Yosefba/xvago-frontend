import { useState, useEffect } from 'react'
import { useLocale } from 'next-intl'
import { HotelPageDto, getHotelPage } from '@/lib/api/hotels'
import { RoomOccupancyConfig } from '@/lib/api/bookings'
import { parseHotelSlug } from '@/lib/search/hotel-slug'

interface UseHotelDataParams {
  hotelId: string
  checkIn: string
  checkOut: string
  guests: RoomOccupancyConfig
}

interface UseHotelDataReturn {
  hotelData: HotelPageDto | null
  isLoading: boolean
  error: string | null
}

/**
 * Custom hook to fetch and manage hotel data
 */
export const useHotelData = ({
  hotelId,
}: UseHotelDataParams): UseHotelDataReturn => {
  const locale = useLocale()
  const [hotelData, setHotelData] = useState<HotelPageDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHotelData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const { id } = parseHotelSlug(hotelId)
        const resolvedHotelId = id ?? hotelId
        const hotel = await getHotelPage({ hotelId: resolvedHotelId, locale })
        setHotelData(hotel)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load hotel details'
        console.error('[useHotelData] Hotel fetch error:', err)
        setError(errorMessage)
      } finally {
        setIsLoading(false)
      }
    }

    fetchHotelData()
  }, [hotelId, locale])

  return { hotelData, isLoading, error }
}
