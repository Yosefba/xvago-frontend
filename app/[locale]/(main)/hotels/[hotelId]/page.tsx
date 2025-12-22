import { notFound, redirect } from 'next/navigation'
import HotelPage from '@/components/HotelPage/HotelPage'
import { getHotelPage } from '@/lib/api/hotels'
import { parseHotelSlug, buildHotelSlug } from '@/lib/search/hotel-slug'
import { parseDate, ensureValidDateRange, formatDate } from '@/lib/search/dates'
import { parseOccupancy, serializeOccupancy, DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'

/**
 * SSR Hotel Page - Server Component for SEO
 * Fetches hotel data on the server for search engine crawlers
 * Uses default dates (today + 1 night) if not provided
 *
 * Route: /[locale]/hotels/[hotelId]
 * Example: /en/hotels/grand-hotel-123?checkIn=2025-01-15&checkOut=2025-01-16&guests=2
 */
export default async function HotelPageRoute({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; hotelId: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const awaitedParams = await params
  const awaitedSearchParams = await searchParams
  const locale = awaitedParams?.locale || 'en'

  // Parse hotel ID and slug from URL
  const { id: hotelId, slug: slugFromUrl } = parseHotelSlug(awaitedParams?.hotelId)

  if (!hotelId) {
    redirect(`/${locale}`)
  }

  const numericHotelId = Number(hotelId)
  if (!Number.isFinite(numericHotelId)) {
    notFound()
  }

  // Parse search params using shared utilities
  const rawCheckIn =
    typeof awaitedSearchParams.checkIn === 'string' ? awaitedSearchParams.checkIn : null
  const rawCheckOut =
    typeof awaitedSearchParams.checkOut === 'string' ? awaitedSearchParams.checkOut : null
  const rawGuests =
    typeof awaitedSearchParams.guests === 'string' ? awaitedSearchParams.guests : null
  const searchId =
    typeof awaitedSearchParams.searchId === 'string' ? awaitedSearchParams.searchId : undefined

  const range = ensureValidDateRange(parseDate(rawCheckIn), parseDate(rawCheckOut))
  const guests = parseOccupancy(rawGuests) ?? DEFAULT_OCCUPANCY
  const checkIn = formatDate(range.checkIn)
  const checkOut = formatDate(range.checkOut)

  // Fetch hotel data on server
  const hotelData = await getHotelPage({
    hid: numericHotelId,
    checkin: checkIn,
    checkout: checkOut,
    guests,
  })

  if (!hotelData) {
    notFound()
  }

  // Canonical slug enforcement - redirect if URL slug doesn't match hotel name
  const canonicalSlug = buildHotelSlug(hotelData.name || '', hotelId)
  if (`${slugFromUrl}-${hotelId}` !== canonicalSlug) {
    const qs = new URLSearchParams()
    if (checkIn) qs.set('checkIn', checkIn)
    if (checkOut) qs.set('checkOut', checkOut)
    if (guests) qs.set('guests', serializeOccupancy(guests))
    if (searchId) qs.set('searchId', searchId)
    qs.set('hotelName', hotelData.name || '')

    const queryString = qs.toString()
    redirect(
      queryString
        ? `/${locale}/hotels/${canonicalSlug}?${queryString}`
        : `/${locale}/hotels/${canonicalSlug}`
    )
  }

  return (
    <HotelPage
      hotelId={hotelId}
      checkIn={checkIn}
      checkOut={checkOut}
      guests={guests}
      searchId={searchId}
      initialHotel={hotelData}
    />
  )
}
