'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { getHotelPage, getRoomAvailability, HotelPageDto } from '@/lib/api/hotels';
import { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import ImageGallery from './ImageGallery';
import HotelPageHeader from './HotelPageHeader';
import HotelDescription from './HotelDescription';
import HotelAmenities from './HotelAmenities';
import HotelMetapolicies from './HotelMetapolicies';
import RoomAvailability from './RoomAvailability';

interface HotelPageProps {
  hotelId: string | number;
  checkIn?: string;
  checkOut?: string;
  guests?: any;
  searchId?: string;
  onBook?: (rateHash: string) => void;
}

/**
 * HotelPage component - Reusable component for displaying hotel details
 * Can be used in Next.js pages or within dialogs/modals
 */
export default function HotelPage({ hotelId, checkIn, checkOut, guests, searchId, onBook }: HotelPageProps) {
  const searchParams = useSearchParams();
  const hid = typeof hotelId === 'string' ? Number(hotelId) : hotelId;

  const [hotel, setHotel] = useState<HotelPageDto>();
  const [roomsData, setRoomsData] = useState<RoomAvailabilityDto>();
  const [loading, setLoading] = useState(false);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const containerRef = useRef<React.ElementRef<typeof ScrollArea>>(null);
  const roomsRef = useRef<HTMLDivElement>(null);

  // Fetch hotel details
  useEffect(() => {
    if (!hid || Number.isNaN(hid)) return;

    let abort = false;
    setLoading(true);

    getHotelPage({ hid, checkin: checkIn, checkout: checkOut, guests })
      .then(r => {
        if (abort) return;
        setHotel(r);
      })
      .catch(err => console.error('Failed to fetch hotel details:', err))
      .finally(() => !abort && setLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests]);

  // Fetch room availability
  useEffect(() => {
    if (!hid || !checkIn || !checkOut || Number.isNaN(hid)) return;

    let abort = false;
    setRoomsLoading(true);

    getRoomAvailability({
      hid,
      checkin: checkIn,
      checkout: checkOut,
      guests,
      searchId: searchId || searchParams?.get('searchId') || undefined,
    })
      .then(data => {
        if (abort) return;
        setRoomsData(data);
      })
      .catch(err => console.error('Failed to fetch room availability:', err))
      .finally(() => !abort && setRoomsLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests, searchId, searchParams]);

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
          top: offset,
          behavior: 'smooth',
        });
      }
    }
  };

  const handleBookRoom = (rateHash: string) => {
    if (onBook) {
      onBook(rateHash);
    }
  };

  // Calculate number of nights
  const nights = checkIn && checkOut ? Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)) : 0;

  if (loading || !hotel) {
    return <HotelPageSkeleton />;
  }

  const lowestPrice = getLowestPrice();

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <ScrollArea className="h-full" ref={containerRef}>
        <div className="mx-auto max-w-[1400px] px-0 py-0 sm:px-2 md:px-3 md:py-8">
          <div className="flex flex-col items-stretch gap-2 md:gap-2">
            <div className="w-full">
              <div className={cn('overflow-hidden rounded-none shadow-lg md:my-0 md:rounded-4xl')}>
                {hotel?.images && <ImageGallery rawImages={hotel.images} hotelName={hotel.name ?? 'Hotel'} hotelHid={hid} />}
              </div>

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

            <div className="w-full">
              <HotelDescription description={hotel?.description} />
            </div>

            {hotel?.amenities && hotel.amenities.length > 0 && (
              <div className="w-full">
                <HotelAmenities amenities={hotel.amenities} />
              </div>
            )}

            {hotel?.metapolicies?.hasAnyPolicies && (
              <div className="w-full">
                <HotelMetapolicies metapolicies={hotel.metapolicies} extraInfo={hotel.extraInfo} />
              </div>
            )}

            {/* Room Availability Section */}
            {checkIn && checkOut && (
              <div className="w-full" ref={roomsRef}>
                <RoomAvailability roomsData={roomsData || null} loading={roomsLoading} onBook={handleBookRoom} />
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

const HotelPageSkeleton = () => {
  return (
    <div className="mx-auto max-w-7xl py-4">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-[400px] rounded-xl" />
        <div>
          <Skeleton className="h-12 w-[60%]" />
          <Skeleton className="mt-1 h-6 w-[40%]" />
        </div>
        <Skeleton className="h-[200px] rounded-lg" />
        <Skeleton className="h-[300px] rounded-lg" />
      </div>
    </div>
  );
};
