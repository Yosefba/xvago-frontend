'use client'

import { useMemo } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/routing'
import dynamic from 'next/dynamic'
import { parseHotelSlug } from '@/lib/search/hotel-slug'
import { parseDate, ensureValidDateRange, formatDate } from '@/lib/search/dates'
import { parseOccupancy, DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'
import { Loader2 } from 'lucide-react'

// Dynamic import for the heavy HotelPage component
const HotelPage = dynamic(() => import('@/components/HotelPage/HotelPage'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <Loader2 className="text-primary h-8 w-8 animate-spin" />
    </div>
  ),
})

/**
 * CSR Hotel Page
 * Client-side rendered page for interactive navigation from search results
 * No server-side data fetching - all data loaded via React Query
 */
export default function CSRHotelPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()

  const { id: hotelId } = parseHotelSlug(params.hotelId as string)

  const parsedParams = useMemo(() => {
    const rawCheckIn = searchParams?.get('checkIn')
    const rawCheckOut = searchParams?.get('checkOut')
    const rawGuests = searchParams?.get('guests')
    const searchId = searchParams?.get('searchId') ?? undefined

    const range = ensureValidDateRange(parseDate(rawCheckIn), parseDate(rawCheckOut))
    const guests = parseOccupancy(rawGuests) ?? DEFAULT_OCCUPANCY

    return {
      checkIn: formatDate(range.checkIn),
      checkOut: formatDate(range.checkOut),
      guests,
      searchId,
    }
  }, [searchParams])

  if (!hotelId) {
    router.replace('/')
    return null
  }

  return (
    <HotelPage
      hotelId={hotelId}
      checkIn={parsedParams.checkIn}
      checkOut={parsedParams.checkOut}
      guests={parsedParams.guests}
      searchId={parsedParams.searchId}
      // No initialHotel/initialRooms - pure CSR
    />
  )
}
