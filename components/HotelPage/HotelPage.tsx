'use client'

import React, { useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from '@/i18n/routing'
import type { HotelPageDto } from '@/lib/api/hotels'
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
import { HotelPageSkeleton } from './HotelPageSkeleton'
import { useSelectedCurrency } from '@/lib/hooks/use-selected-currency'
import { useCurrencyStore } from '@/lib/stores/currency-store'

const HotelMapPreview = dynamic(() => import('./HotelMapPreview'), {
  loading: () => <MapPreviewSkeleton />,
  ssr: false,
})

interface HotelPageProps {
  hotelId: string | number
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
  const hid = typeof hotelId === 'string' ? Number(hotelId) : hotelId
  const selectedCurrency = useSelectedCurrency()
  const searchRefreshToken = useCurrencyStore(state => state.searchRefreshToken)
  const setCurrencyFromBackend = useCurrencyStore(state => state.setCurrencyFromBackend)

  const containerRef = useRef<HTMLDivElement>(null)
  const roomsRef = useRef<HTMLDivElement>(null)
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
    refreshKey: searchRefreshToken,
    initialData: initialRooms ?? undefined,
    enabled: Boolean(checkIn) && Boolean(checkOut) && !initialRooms,
  })

  useEffect(() => {
    if (roomsData?.effectiveCurrency) {
      setCurrencyFromBackend(roomsData.effectiveCurrency, roomsData.currencySource)
    }
  }, [roomsData?.effectiveCurrency, roomsData?.currencySource, setCurrencyFromBackend])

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

  if (hotelLoading || !hotel) {
    return <HotelPageSkeleton />
  }

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0
  const lowestPrice = getLowestPrice(roomsData)
  const hasMap = typeof hotel.latitude === 'number' && typeof hotel.longitude === 'number'
  const displayCurrency = roomsData?.effectiveCurrency ?? selectedCurrency

  return (
    <div className="text-foreground bg-background flex min-h-full flex-1 flex-col text-base leading-relaxed">
      <div
        className="mx-auto w-full max-w-[1400px] px-0 py-0 pb-8 sm:px-2 md:px-3 md:py-8"
        ref={containerRef}
      >
        <div className="flex flex-col items-stretch md:gap-2">
          {/* Gallery Section - Sticky on mobile */}
          <div className="scroll-blur-effect sticky top-[var(--header-height)] z-0 md:relative md:top-0">
            <div className={cn('overflow-hidden rounded-none md:my-0 md:rounded-4xl')}>
              {hotel?.images && (
                <ImageGallery
                  rawImages={hotel.images}
                  hotelName={hotel.name ?? 'Hotel'}
                  hotelHid={hid}
                />
              )}
            </div>
          </div>

          {/* Content Section - Sliding drawer effect on mobile */}
          <div className="bg-background relative z-10 -mt-[var(--drawer-overlap-mobile)] flex flex-col gap-4 rounded-t-[32px] md:mt-0 md:rounded-none md:bg-transparent">
            <div className="w-full md:mt-4">
              <HotelPageHeader
                address={hotel.address}
                name={hotel.name ?? ''}
                rating={hotel.starRating}
                distanceFromCenter=""
                distanceFromLandmark=""
                priceFrom={lowestPrice}
                currency={displayCurrency}
                isPriceLoading={roomsLoading}
                onShowRooms={scrollToRooms}
                totalNights={nights}
              />
            </div>

            <div className="mx-2 flex flex-col gap-4 md:mx-0">
              {/* Map & Amenities Row */}
              {((hotel?.amenities && hotel.amenities.length > 0) || hasMap) && (
                <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-12">
                  {hasMap && (
                    <div
                      className={cn(
                        hotel?.amenities && hotel.amenities.length > 0
                          ? 'md:col-span-8'
                          : 'md:col-span-12'
                      )}
                    >
                      <HotelMapPreview
                        hotelName={hotel.name ?? ''}
                        coordinates={[hotel.longitude, hotel.latitude]}
                        pointsOfInterest={hotel.pointsOfInterest}
                      />
                    </div>
                  )}

                  {hotel?.amenities && hotel.amenities.length > 0 && (
                    <div className={cn(hasMap ? 'md:col-span-4' : 'md:col-span-12')}>
                      <PopularAmenitiesCard
                        amenities={hotel.amenities}
                        onSeeAll={scrollToAmenities}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Description Section */}
              <div className="w-full">
                <HotelDescription description={hotel?.description} />
              </div>

              {/* Full Width Sections */}
              <div className="mt-12 flex flex-col gap-4">
                {/* Rooms Section */}
                {checkIn && checkOut && (
                  <div className="w-full scroll-mt-24" ref={roomsRef}>
                    <RoomAvailability
                      roomsData={roomsData || null}
                      loading={roomsLoading}
                      error={roomsError}
                      onRetry={retryRooms}
                      onBook={handleBookRoom}
                      currencyCode={displayCurrency}
                    />
                  </div>
                )}

                {/* Amenities Section */}
                {hotel?.amenities && hotel.amenities.length > 0 && (
                  <div className="w-full scroll-mt-24" ref={amenitiesRef}>
                    <HotelAmenities amenities={hotel.amenities} />
                  </div>
                )}

                {/* Policies Section */}
                {hotel?.metapolicies?.hasAnyPolicies && (
                  <div className="w-full">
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
