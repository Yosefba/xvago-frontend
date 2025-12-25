'use client'

import React, { useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { HotelPageDto } from '@/lib/api/hotels'
import type { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto'
import type { RoomOccupancyConfig } from '@/types/general'
import { useHotelPage } from '@/lib/hooks/use-hotel-page'
import { useRoomAvailability, getLowestPrice } from '@/lib/hooks/use-room-availability'
import { calculateNights } from '@/lib/search/dates'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import ImageGallery from './ImageGallery'
import HotelPageHeader from './HotelPageHeader'
import HotelDescription from './HotelDescription'
import HotelAmenities from './HotelAmenities'
import HotelMetapolicies from './HotelMetapolicies'
import RoomAvailability from './RoomAvailability'
import HotelMapPreview from './HotelMapPreview'
import PopularAmenitiesCard from './PopularAmenitiesCard'
import { HotelPageSkeleton } from './HotelPageSkeleton'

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

  const containerRef = useRef<React.ElementRef<typeof ScrollArea>>(null)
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
    initialData: initialRooms ?? undefined,
    enabled: Boolean(checkIn) && Boolean(checkOut) && !initialRooms,
  })

  const scrollToRooms = () => {
    if (roomsRef.current && containerRef.current) {
      const viewport = containerRef.current.querySelector(
        '[data-slot="scroll-area-viewport"]'
      ) as HTMLElement
      if (viewport) {
        const target = roomsRef.current
        const containerTop = viewport.getBoundingClientRect().top
        const targetTop = target.getBoundingClientRect().top
        const offset = targetTop - containerTop + viewport.scrollTop

        viewport.scrollTo({
          top: offset - 20,
          behavior: 'smooth',
        })
      }
    }
  }

  const scrollToAmenities = () => {
    if (amenitiesRef.current && containerRef.current) {
      const viewport = containerRef.current.querySelector(
        '[data-slot="scroll-area-viewport"]'
      ) as HTMLElement
      if (viewport) {
        const target = amenitiesRef.current
        const containerTop = viewport.getBoundingClientRect().top
        const targetTop = target.getBoundingClientRect().top
        const offset = targetTop - containerTop + viewport.scrollTop

        viewport.scrollTo({
          top: offset - 20,
          behavior: 'smooth',
        })
      }
    }
  }

  const handleBookRoom = (rateHash: string) => {
    if (onBook) {
      onBook(rateHash)
      return
    }
    router.push(`/hotels/${hotelId}/payment?rateHash=${rateHash}`)
  }

  if (hotelLoading || !hotel) {
    return <HotelPageSkeleton />
  }

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0
  const lowestPrice = getLowestPrice(roomsData)
  const hasMap = typeof hotel.latitude === 'number' && typeof hotel.longitude === 'number'

  return (
    <div className="text-foreground bg-background flex min-h-0 flex-1 flex-col overflow-hidden text-base leading-relaxed">
      <ScrollArea className="h-full" ref={containerRef}>
        <div className="mx-auto max-w-[1400px] px-0 py-0 sm:px-2 md:px-3 md:py-8">
          <div className="flex flex-col items-stretch gap-2 md:gap-2">
            {/* Gallery & Header Section - Overlapping on mobile */}
            <div className="relative">
              {/* Gallery */}
              <div className={cn('overflow-hidden rounded-none md:my-0 md:rounded-4xl')}>
                {hotel?.images && (
                  <ImageGallery
                    rawImages={hotel.images}
                    hotelName={hotel.name ?? 'Hotel'}
                    hotelHid={hid}
                  />
                )}
              </div>

              {/* Header - Positioned over gallery on mobile, below on desktop */}
              <div className="relative -top-5 z-10 w-full md:static md:mt-4">
                <HotelPageHeader
                  address={hotel.address}
                  name={hotel.name ?? ''}
                  rating={hotel.starRating}
                  distanceFromCenter=""
                  distanceFromLandmark=""
                  priceFrom={lowestPrice}
                  isPriceLoading={roomsLoading}
                  onShowRooms={scrollToRooms}
                  totalNights={nights}
                />
              </div>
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
      </ScrollArea>
    </div>
  )
}
