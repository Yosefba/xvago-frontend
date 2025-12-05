'use client';

import { useEffect, useState, useRef } from 'react';
import { Box, Stack, Skeleton, Container, Grid } from '@mui/material';
import { useParams, useSearchParams } from 'next/navigation';
import { getHotelPage, getRoomAvailability, HotelPageDto, RoomAvailabilityDto } from '@/lib/api/hotels';
import { useSearch } from '@/contexts/SearchContext';
import ImageGallery from '@/components/HotelPage/ImageGallery';
import HotelPageHeader from '@/components/HotelPage/HotelPageHeader';
import HotelDescription from '@/components/HotelPage/HotelDescription';
import HotelAmenities from '@/components/HotelPage/HotelAmenities';
import HotelMetapolicies from '@/components/HotelPage/HotelMetapolicies';

export default function HotelPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const hotelId = params?.hotelId as string;
  const searchId = searchParams?.get('searchId') || undefined;

  const { occupancy, getCheckInString, getCheckOutString } = useSearch();
  const checkIn = getCheckInString() ?? '';
  const checkOut = getCheckOutString() ?? '';
  const guests = occupancy;

  const hid = Number(hotelId);

  const [hotel, setHotel] = useState<HotelPageDto>();
  const [roomsData, setRoomsData] = useState<RoomAvailabilityDto>();
  const [loading, setLoading] = useState(false);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const roomsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hotelId || Number.isNaN(hid)) return;

    let abort = false;
    setLoading(true);

    getHotelPage({ hid, guests })
      .then(r => {
        if (abort) return;
        setHotel(r);
      })
      .catch(err => console.error('Failed to fetch hotel details:', err))
      .finally(() => !abort && setLoading(false));

    return () => {
      abort = true;
    };
  }, [hotelId, hid, guests]);

  useEffect(() => {
    if (!hid || !checkIn || !checkOut || Number.isNaN(hid)) return;

    let abort = false;
    setRoomsLoading(true);

    getRoomAvailability({ hid, checkin: checkIn, checkout: checkOut, guests, searchId })
      .then(data => {
        if (abort) return;
        setRoomsData(data);
      })
      .catch(err => console.error('Failed to fetch room availability:', err))
      .finally(() => !abort && setRoomsLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests, searchId]);

  if (loading || !hotel) {
    return <HotelPageSkeleton />;
  }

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

          <Grid size={{ xs: 12 }} ref={roomsRef}>
            {/* Room availability placeholder - can add RoomAvailability component later */}
            <Box sx={{ p: 3, border: 1, borderColor: 'divider', borderRadius: 3 }}>
              <div>Room availability coming soon...</div>
            </Box>
          </Grid>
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
