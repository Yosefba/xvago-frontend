'use client';

import { useEffect, useState, useRef } from 'react';
import { Box, Grid, Skeleton, Container, Stack, Card, Typography, Button, Chip, Divider } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { getHotelPage, getRoomAvailability, HotelPageDto } from '@/lib/api/hotels';
import { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto';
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
  const containerRef = useRef<HTMLDivElement>(null);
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
      const container = containerRef.current;
      const target = roomsRef.current;
      const containerTop = container.getBoundingClientRect().top;
      const targetTop = target.getBoundingClientRect().top;
      const offset = targetTop - containerTop + container.scrollTop;

      container.scrollTo({
        top: offset,
        behavior: 'smooth',
      });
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
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        overflow: 'auto',
      }}
      ref={containerRef}
    >
      <Box
        sx={{
          maxWidth: '1400px',
          margin: '0 auto',
          px: { xs: 0, sm: 2, md: 3 },
          py: { xs: 2, md: 8 },
        }}
      >
        <Grid container spacing={{ xs: 2, md: 2 }} sx={{ alignItems: 'stretch' }}>
          <Grid size={{ xs: 12 }}>
            <Box
              sx={{
                borderRadius: { xs: 0, md: 8 },
                my: { xs: -2, md: 0 },
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              }}
            >
              {hotel?.images && <ImageGallery rawImages={hotel.images} hotelName={hotel.name ?? 'Hotel'} hotelHid={hid} />}
            </Box>

            <HotelPageHeader
              address={hotel.address}
              name={hotel.name ?? ''}
              rating={hotel.starRating}
              distanceFromCenter=""
              distanceFromLandmark=""
              priceFrom={lowestPrice}
              isPriceLoading={roomsLoading}
              onShowRooms={scrollToRooms}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 12 }}>
            <HotelDescription description={hotel?.description} />
          </Grid>

          {hotel?.amenities && hotel.amenities.length > 0 && (
            <Grid size={{ xs: 12, md: 12 }}>
              <HotelAmenities amenities={hotel.amenities} />
            </Grid>
          )}

          {hotel?.metapolicies?.hasAnyPolicies && (
            <Grid size={{ xs: 12, md: 12 }}>
              <HotelMetapolicies metapolicies={hotel.metapolicies} extraInfo={hotel.extraInfo} />
            </Grid>
          )}

          {/* Room Availability Section */}
          {checkIn && checkOut && (
            <Grid size={{ xs: 12, md: 12 }} ref={roomsRef}>
              <RoomAvailability roomsData={roomsData || null} loading={roomsLoading} onBook={handleBookRoom} />
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
}

const HotelPageSkeleton = () => {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 3 }} />
        <Box>
          <Skeleton variant="text" width="60%" height={48} />
          <Skeleton variant="text" width="40%" height={24} sx={{ mt: 1 }} />
        </Box>
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
      </Stack>
    </Container>
  );
};
