'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getHotelPage, getRoomAvailability, HotelPageDto, parseRoomAvailabilityError, RoomAvailabilityError } from '@/lib/api/hotels';
import { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto';
import { RoomOccupancyConfig } from '@/types/general';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import ImageGallery from './ImageGallery';
import HotelPageHeader from './HotelPageHeader';
import HotelDescription from './HotelDescription';
import HotelAmenities from './HotelAmenities';
import HotelMetapolicies from './HotelMetapolicies';
import RoomAvailability from './RoomAvailability';
import HotelMapPreview from './HotelMapPreview';
import PopularAmenitiesCard from './PopularAmenitiesCard';

interface HotelPageProps {
  hotelId: string | number;
  checkIn?: string;
  checkOut?: string;
  guests?: Array<{ adults: number; children: number[] }>;
  searchId?: string;
  onBook?: (rateHash: string) => void;
  initialHotel?: HotelPageDto | null;
  initialRooms?: RoomAvailabilityDto | null;
}

/**
 * HotelPage component - Reusable component for displaying hotel details
 * Can be used in Next.js pages or within dialogs/modals
 */
export default function HotelPage({ hotelId, checkIn, checkOut, guests, searchId, onBook, initialHotel, initialRooms }: HotelPageProps) {
  const router = useRouter();
  const hid = typeof hotelId === 'string' ? Number(hotelId) : hotelId;

  const [hotel, setHotel] = useState<HotelPageDto | undefined>(initialHotel ?? undefined);
  const [roomsData, setRoomsData] = useState<RoomAvailabilityDto | undefined>(initialRooms ?? undefined);
  const [loading, setLoading] = useState(!initialHotel);
  const [roomsLoading, setRoomsLoading] = useState(!initialRooms);
  const [roomsError, setRoomsError] = useState<RoomAvailabilityError | null>(null);
  const containerRef = useRef<React.ElementRef<typeof ScrollArea>>(null);
  const roomsRef = useRef<HTMLDivElement>(null);
  const amenitiesRef = useRef<HTMLDivElement>(null);

  // Fetch hotel details
  useEffect(() => {
    if (!hid || Number.isNaN(hid)) return;
    if (initialHotel) return;

    let abort = false;
    // Defer setState to avoid synchronous setState in effect
    requestAnimationFrame(() => {
      if (!abort) {
        setLoading(true);
      }
    });

    const guestsConfig: RoomOccupancyConfig = guests ?? [{ adults: 2, children: [] }];
    getHotelPage({ hid, checkin: checkIn, checkout: checkOut, guests: guestsConfig })
      .then(r => {
        if (abort) return;
        setHotel(r);
      })
      .catch(err => console.error('Failed to fetch hotel details:', err))
      .finally(() => !abort && setLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests, initialHotel]);

  // Fetch room availability
  useEffect(() => {
    if (!hid || !checkIn || !checkOut || Number.isNaN(hid)) return;
    if (initialRooms) return;

    let abort = false;
    // Defer setState to avoid synchronous setState in effect
    requestAnimationFrame(() => {
      if (!abort) {
        setRoomsLoading(true);
        setRoomsError(null);
      }
    });

    const guestsConfig: RoomOccupancyConfig = guests ?? [{ adults: 2, children: [] }];
    getRoomAvailability({
      hid,
      checkin: checkIn,
      checkout: checkOut,
      guests: guestsConfig,
      searchId: searchId || undefined,
    })
      .then(data => {
        if (abort) return;
        setRoomsData(data);
        setRoomsError(null);
      })
      .catch(err => {
        if (abort) return;
        console.error('Failed to fetch room availability:', err);
        const parsedError = parseRoomAvailabilityError(err);
        setRoomsError(parsedError);
        setRoomsData(undefined);
      })
      .finally(() => !abort && setRoomsLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests, searchId, initialRooms]);

  const retryFetchRooms = () => {
    if (!hid || !checkIn || !checkOut || Number.isNaN(hid)) return;

    setRoomsLoading(true);
    setRoomsError(null);

    const guestsConfig: RoomOccupancyConfig = guests ?? [{ adults: 2, children: [] }];
    getRoomAvailability({
      hid,
      checkin: checkIn,
      checkout: checkOut,
      guests: guestsConfig,
      searchId: searchId || undefined,
    })
      .then(data => {
        setRoomsData(data);
        setRoomsError(null);
      })
      .catch(err => {
        console.error('Failed to fetch room availability:', err);
        const parsedError = parseRoomAvailabilityError(err);
        setRoomsError(parsedError);
        setRoomsData(undefined);
      })
      .finally(() => setRoomsLoading(false));
  };

  const getLowestPrice = (): number | null => {
    if (!roomsData?.roomsAvailable || roomsData.roomsAvailable.length === 0) return null;

    let lowestPrice: number | null = null;
    roomsData.roomsAvailable.forEach(room => {
      room.rates.forEach(rate => {
        const price = parseFloat(rate.net);
        if (lowestPrice === null || price < lowestPrice) {
          lowestPrice = price;
        }
      });
    });

    return lowestPrice;
  };

  const scrollToRooms = () => {
    if (roomsRef.current && containerRef.current) {
      const viewport = containerRef.current.querySelector('[data-slot="scroll-area-viewport"]') as HTMLElement;
      if (viewport) {
        const target = roomsRef.current;
        const containerTop = viewport.getBoundingClientRect().top;
        const targetTop = target.getBoundingClientRect().top;
        const offset = targetTop - containerTop + viewport.scrollTop;

        viewport.scrollTo({
          top: offset - 20, // Small offset
          behavior: 'smooth',
        });
      }
    }
  };

  const scrollToAmenities = () => {
    if (amenitiesRef.current && containerRef.current) {
      const viewport = containerRef.current.querySelector('[data-slot="scroll-area-viewport"]') as HTMLElement;
      if (viewport) {
        const target = amenitiesRef.current;
        const containerTop = viewport.getBoundingClientRect().top;
        const targetTop = target.getBoundingClientRect().top;
        const offset = targetTop - containerTop + viewport.scrollTop;

        viewport.scrollTo({
          top: offset - 20,
          behavior: 'smooth',
        });
      }
    }
  };

  const handleBookRoom = (rateHash: string) => {
    if (onBook) {
      onBook(rateHash);
      return;
    }
    // Default navigation to payment page when no handler provided
    router.push(`/hotels/${hotelId}/payment?rateHash=${rateHash}`);
  };

  // Calculate number of nights
  const nights = checkIn && checkOut ? Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)) : 0;

  if (loading || !hotel) {
    return <HotelPageSkeleton />;
  }

  const lowestPrice = getLowestPrice();
  const hasMap = typeof hotel.latitude === 'number' && typeof hotel.longitude === 'number';

  return (
    <div className="text-foreground flex min-h-0 flex-1 flex-col overflow-hidden text-base leading-relaxed">
      <ScrollArea className="h-full" ref={containerRef}>
        <div className="mx-auto max-w-[1400px] px-0 py-0 sm:px-2 md:px-3 md:py-8">
          <div className="flex flex-col items-stretch gap-2 md:gap-2">
            {/* Gallery Section */}
            <div className={cn('overflow-hidden rounded-none shadow-lg md:my-0 md:rounded-4xl')}>
              {hotel?.images && <ImageGallery rawImages={hotel.images} hotelName={hotel.name ?? 'Hotel'} hotelHid={hid} />}
            </div>

            {/* Header Section */}
            <div className="w-full">
              <div className="-mt-4.5 md:mt-0">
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

            {/* Map & Amenities Row */}
            {((hotel?.amenities && hotel.amenities.length > 0) || hasMap) && (
              <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-12">
                {hasMap && (
                  <div className={cn(hotel?.amenities && hotel.amenities.length > 0 ? 'md:col-span-8' : 'md:col-span-12')}>
                    <HotelMapPreview
                      hotelName={hotel.name ?? ''}
                      coordinates={[hotel.longitude, hotel.latitude]}
                      pointsOfInterest={hotel.pointsOfInterest}
                    />
                  </div>
                )}

                {hotel?.amenities && hotel.amenities.length > 0 && (
                  <div className={cn(hasMap ? 'md:col-span-4' : 'md:col-span-12')}>
                    <PopularAmenitiesCard amenities={hotel.amenities} onSeeAll={scrollToAmenities} />
                  </div>
                )}
              </div>
            )}

            {/* Description Section */}
            <div className="w-full">
              <HotelDescription description={hotel?.description} />
            </div>

            {/* Full Width Sections */}
            <div className="flex flex-col gap-8">
              {/* Rooms Section */}
              {checkIn && checkOut && (
                <div className="w-full scroll-mt-24" ref={roomsRef}>
                  <RoomAvailability roomsData={roomsData || null} loading={roomsLoading} error={roomsError} onRetry={retryFetchRooms} onBook={handleBookRoom} />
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
                  <HotelMetapolicies metapolicies={hotel.metapolicies} extraInfo={hotel.extraInfo} />
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

const HotelPageSkeleton = () => {
  return (
    <div className="mx-auto max-w-7xl py-4">
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-12 w-32" />
        </div>
        <Skeleton className="h-[400px] rounded-xl" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="space-y-6 lg:col-span-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
