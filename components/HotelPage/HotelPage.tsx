'use client'

import React, { useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from '@/i18n/routing'
import type { HotelIdentifier, HotelPageDto } from '@/lib/api/hotels'
import type { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto'
import type { RoomOccupancyConfig } from '@/types/general'
import { useHotelPage } from '@/lib/hooks/use-hotel-page'
import { useRoomAvailability, getLowestPrice } from '@/lib/hooks/use-room-availability'
import { calculateNights } from '@/lib/search/dates'
import { buildHotelSlug } from '@/lib/search/hotel-slug'
import { cn } from '@/lib/utils'
import ImageGallery from './ImageGallery'
import HotelPageHeader from './HotelPageHeader'
import HotelDescription from './HotelDescription'
import HotelAmenities from './HotelAmenities'
import HotelMetapolicies from './HotelMetapolicies'
import RoomAvailability from './RoomAvailability'
import { MapPreviewSkeleton } from './MapPreviewSkeleton'
import PopularAmenitiesCard from './PopularAmenitiesCard'
import HotelPointsOfInterestPanel from './HotelPointsOfInterestPanel'
import { HotelPageSkeleton } from './HotelPageSkeleton'
import { useSelectedCurrency } from '@/lib/hooks/use-selected-currency'
import { Separator } from '@/components/ui/separator'
import { useSearch } from '@/contexts/SearchContext'
import {
  HOTEL_PAGE_CONTENT_GUTTER,
  HOTEL_PAGE_DIVIDER,
  HOTEL_PAGE_SECTION_PADDING_Y,
  HOTEL_PAGE_SECTION_SHELL,
} from './sectionStyles'

const HotelMapPreview = dynamic(() => import('./HotelMapPreview'), {
  loading: () => <MapPreviewSkeleton variant="panoramic" />,
  ssr: false,
})

interface HotelPageProps {
  hotelId: HotelIdentifier
  checkIn?: string
  checkOut?: string
  guests?: RoomOccupancyConfig
  searchId?: string
  onBook?: (rateHash: string) => void
  initialHotel?: HotelPageDto | null
  initialRooms?: RoomAvailabilityDto | null
}

/**
 * HotelPage component - Reusable component for displaying hotel details
 * Uses React Query for data fetching and caching
 * Can be used in Next.js pages or within dialogs/modals
 */
export default function HotelPage({
  hotelId,
  checkIn,
  checkOut,
  guests,
  searchId,
  onBook,
  initialHotel,
  initialRooms,
}: HotelPageProps) {
  const router = useRouter()
  const hid = hotelId
  const selectedCurrency = useSelectedCurrency()
  const { setSelectedDestination, isNavigationPending } = useSearch()

  const roomsRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const amenitiesRef = useRef<HTMLDivElement>(null)

  // Fetch hotel details using React Query
  const { data: hotel, isLoading: hotelLoading } = useHotelPage({
    hotelId: hid,
    checkIn,
    checkOut,
    guests,
    initialData: initialHotel ?? undefined,
    // Skip fetch if SSR provided data (data already in cache via initialData)
    enabled: !initialHotel,
  })

  // Fetch room availability using React Query
  const {
    data: roomsData,
    isLoading: roomsLoading,
    error: roomsError,
    retry: retryRooms,
  } = useRoomAvailability({
    hotelId: hid,
    checkIn: checkIn ?? '',
    checkOut: checkOut ?? '',
    guests,
    searchId,
    initialData: initialRooms ?? undefined,
    enabled: Boolean(checkIn) && Boolean(checkOut) && !initialRooms,
  })

  const scrollToRooms = () => {
    if (roomsRef.current) {
      roomsRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest',
      })
    }
  }

  const scrollToAmenities = () => {
    if (amenitiesRef.current) {
      amenitiesRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest',
      })
    }
  }

  const scrollToMap = () => {
    if (mapRef.current) {
      mapRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest',
      })
    }
  }

  const handleBookRoom = (rateHash: string) => {
    if (onBook) {
      onBook(rateHash)
      return
    }
    const hotelSlug = buildHotelSlug(hotel?.name ?? '', hotelId)
    const query = new URLSearchParams()
    query.set('rateHash', rateHash)
    router.push(`/hotels/${hotelSlug}/payment?${query.toString()}`)
  }

  useEffect(() => {
    const hotelName = hotel?.name?.trim()
    if (!hotelName) return

    const hotelKey = String(hid)
    setSelectedDestination({
      id: hotelKey,
      hid: hotelKey,
      name: hotelName,
      region_id: '',
      regionName: '',
      type: 'hotel',
    })
  }, [hid, hotel?.name, setSelectedDestination])

  if (hotelLoading || !hotel) {
    return <HotelPageSkeleton />
  }

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0
  const lowestPrice = getLowestPrice(roomsData)
  const roomsPending = roomsLoading || isNavigationPending
  const hasMap = typeof hotel.latitude === 'number' && typeof hotel.longitude === 'number'
  const hasPopularAmenities = Boolean(hotel?.amenities && hotel.amenities.length > 0)
  const hasDescription = Boolean(hotel?.description && hotel.description.length > 0)
  const totalPois = hotel?.pointsOfInterest
    ? Object.values(hotel.pointsOfInterest).reduce((acc, pois) => acc + pois.length, 0)
    : 0
  const hasPointsOfInterest = totalPois > 0
  const hasOverview = hasPopularAmenities || hasDescription || hasPointsOfInterest
  const displayCurrency = selectedCurrency
  const favoriteHotelHid = undefined
  const hotelAddress =
    hotel.address ?? [hotel.city, hotel.countryCode].filter(Boolean).join(', ')

  return (
    <div className="text-foreground bg-background flex min-h-full flex-1 flex-col text-base leading-relaxed">
      <div className="mx-auto w-full max-w-[1400px] pb-8 md:py-8">
        <div className="flex flex-col items-stretch md:gap-2">
          {/* Gallery Section - Sticky on mobile */}
          <div className="scroll-blur-effect sticky top-[var(--header-height)] z-0 md:relative md:top-0">
            <div
              className={cn('overflow-hidden rounded-none md:mx-5 md:rounded-4xl lg:mx-8 xl:mx-10')}
            >
              {hotel?.images && (
                <ImageGallery
                  rawImages={hotel.images}
                  hotelName={hotel.name ?? 'Hotel'}
                  hotelHid={favoriteHotelHid}
                />
              )}
            </div>
          </div>

          {/* Content Section - Sliding drawer effect on mobile */}
          <div className="bg-background relative z-10 -mt-[var(--drawer-overlap-mobile)] flex flex-col rounded-t-3xl md:mt-0 md:rounded-none md:bg-transparent">
            <div className={cn(HOTEL_PAGE_CONTENT_GUTTER, 'md:mt-4')}>
              <HotelPageHeader
                address={hotelAddress}
                name={hotel.name ?? ''}
                rating={hotel.starRating ?? 0}
                distanceFromCenter=""
                distanceFromLandmark=""
                priceFrom={lowestPrice}
                currency={displayCurrency}
                isPriceLoading={roomsPending}
                onShowRooms={scrollToRooms}
                onShowMap={hasMap ? scrollToMap : undefined}
                totalNights={nights}
              />
            </div>

            <div className="flex flex-col">
              {hasOverview && (
                <>
                  <Separator className={HOTEL_PAGE_DIVIDER} />
                  <section className={cn(HOTEL_PAGE_SECTION_SHELL, 'overflow-hidden')}>
                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-0">
                      {hasDescription && (
                        <div
                          className={cn(
                            hasPopularAmenities || hasPointsOfInterest
                              ? 'lg:col-span-8 lg:pe-8 xl:col-span-9 xl:pe-10'
                              : 'lg:col-span-12'
                          )}
                        >
                          <HotelDescription description={hotel.description} variant="embedded" />
                        </div>
                      )}

                      {(hasPopularAmenities || hasPointsOfInterest) && (
                        <aside
                          className={cn(
                            'space-y-6 pt-2 sm:space-y-7 lg:pt-0',
                            hasDescription
                              ? 'lg:col-span-4 lg:ps-8 xl:col-span-3 xl:ps-10'
                              : 'lg:col-span-12'
                          )}
                        >
                          {hasPopularAmenities && (
                            <PopularAmenitiesCard
                              amenities={hotel.amenities}
                              onSeeAll={scrollToAmenities}
                              variant="embedded"
                            />
                          )}

                          {hasPopularAmenities && hasPointsOfInterest && (
                            <Separator className="opacity-50" />
                          )}

                          {hasPointsOfInterest && (
                            <HotelPointsOfInterestPanel
                              hotelName={hotel.name ?? ''}
                              pointsOfInterest={hotel.pointsOfInterest}
                              variant="embedded"
                            />
                          )}
                        </aside>
                      )}
                    </div>
                  </section>
                  <Separator className={HOTEL_PAGE_DIVIDER} />
                </>
              )}

              {/* Full Width Sections */}
              <div className="flex flex-col">
                {/* Rooms & map share the same content width as the main sections */}
                {/* Rooms Section */}
                {checkIn && checkOut && (
                  <div
                    className={cn(
                      HOTEL_PAGE_SECTION_SHELL,
                      'scroll-mt-24 [background:radial-gradient(ellipse_60%_60%_at_center,_hsl(var(--muted))_0%,_hsl(var(--background))_100%)] dark:[background:radial-gradient(ellipse_60%_60%_at_center,_hsl(var(--card))_0%,_hsl(var(--background))_100%)]'
                    )}
                    ref={roomsRef}
                  >
                    <RoomAvailability
                      roomsData={roomsData || null}
                      loading={roomsPending}
                      error={roomsError}
                      onRetry={retryRooms}
                      onBook={handleBookRoom}
                      currencyCode={displayCurrency}
                    />
                  </div>
                )}

                {/* Panoramic Map Section */}
                {hasMap && (
                  <div
                    className={cn(
                      HOTEL_PAGE_CONTENT_GUTTER,
                      HOTEL_PAGE_SECTION_PADDING_Y,
                      'scroll-mt-24'
                    )}
                    ref={mapRef}
                  >
                    <Separator className="mb-6 sm:mb-7 lg:mb-8" />
                    <HotelMapPreview
                      hotelName={hotel.name ?? ''}
                      address={hotelAddress}
                      coordinates={[hotel.longitude!, hotel.latitude!]}
                      variant="panoramic"
                    />
                  </div>
                )}

                {/* Amenities Section */}
                {hotel?.amenities && hotel.amenities.length > 0 && (
                  <div className="scroll-mt-24" ref={amenitiesRef}>
                    <Separator className={HOTEL_PAGE_DIVIDER} />
                    <HotelAmenities amenities={hotel.amenities} />
                  </div>
                )}

                {/* Policies Section */}
                {hotel?.metapolicies?.hasAnyPolicies && (
                  <div>
                    <Separator className={HOTEL_PAGE_DIVIDER} />
                    <HotelMetapolicies
                      metapolicies={hotel.metapolicies}
                      extraInfo={hotel.extraInfo}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
