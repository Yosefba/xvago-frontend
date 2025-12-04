import React, { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { Box, Typography, Grid, Card, Button, Divider, Skeleton, Rating, useTheme } from '@mui/material';

import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getHotelPage, getRoomAvailability } from '../../api/hotelApi';
import { HotelPageDto } from '../../types/hotelPageDto';
import ImageGallery from './ImageGallery';
import HotelPageHeader from './HotelPageHeader';
import { RoomAvailability, RoomAvailabilitySkeleton } from './RoomAvailability';
import { OccupancyPicker } from './OccupancyPicker';
import HotelAmenities from './HotelAmenities';
import { getAmenityIcon } from '../../utils/amenityIconMapping';
import HotelDescription from './HotelDescription';
import { useScrollRestoration } from '../../hooks/useScrollRestoration';
import DatePicker from './DatePicker';
import { useSearch } from '../../context/SearchContext';
import { AdaptiveDatePicker, AdaptiveOccupancyPicker } from '../HotelSearchBox';
import HotelMetapolicies from './HotelMetapolicies';

// Lazy load the map component to reduce initial bundle size
const HotelMapPreview = lazy(() => import('./Maps/MapboxLocationMap'));

interface HotelPageProps {
  onBack?: () => void;
  onBook?: (hash: string) => void;
  loading?: boolean;
}

const HotelPage: React.FC<HotelPageProps> = ({ onBook }) => {
  const { occupancy, getCheckInString, getCheckOutString } = useSearch();
  const checkIn = getCheckInString() ?? '';
  const checkOut = getCheckOutString() ?? '';
  const guests = occupancy;
  const { hotelId } = useParams<{
    hotelId: string;
  }>();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const [hotel, setHotel] = useState<HotelPageDto>();
  const hid = Number(hotelId);
  const [loading, setLoading] = useState(false);
  const [roomPrice, setRoomPrice] = useState<number | null>(null);
  const [roomPriceLoading, setRoomPriceLoading] = useState(false);
  const amenitiesRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const roomsRef = useRef<HTMLDivElement>(null);

  const searchId = new URLSearchParams(location.search).get('searchId') || undefined;

  // Use scroll restoration hook
  const { saveCurrentPosition } = useScrollRestoration({
    scrollKey: `hotel-${hotelId}`,
    containerRef,
    isDataLoaded: !!hotel,
    isLoading: loading,
    scrollableParentSelector: '.scrollable',
  });
  useEffect(() => {
    if (!hotelId) {
      setHotel(undefined);
      return;
    }

    const hid = Number(hotelId);
    if (Number.isNaN(hid)) return;

    let abort = false;
    setLoading(true);
    getHotelPage({
      hid,
      guests,
    })
      .then(r => {
        if (abort) return;
        setHotel(r);
      })
      .catch(err => console.error('fetch hotel details', err))
      .finally(() => !abort && setLoading(false));

    return () => {
      abort = true;
    };
  }, [hotelId]);

  // Fetch room price separately for header
  useEffect(() => {
    if (!hid || !checkIn || !checkOut || Number.isNaN(hid)) return;

    let abort = false;
    setRoomPriceLoading(true);
    setRoomPrice(null);

    getRoomAvailability({ hid, checkin: checkIn, checkout: checkOut, guests, searchId })
      .then(data => {
        if (abort) return;
        // Get the first room's first rate price
        const firstRoom = data?.roomsAvailable?.[0];
        const firstRate = firstRoom?.rates?.[0];
        if (firstRate?.net) {
          const price = parseFloat(firstRate.net);
          setRoomPrice(isNaN(price) ? null : price);
        }
      })
      .catch(err => console.error('Failed to fetch room price:', err))
      .finally(() => !abort && setRoomPriceLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests, searchId]);

  if (loading || !hotel) {
    console.log(loading, hotel);
    return <HotelPageSkeleton />;
  }

  const scrollToAmenities = () => {
    if (amenitiesRef.current && containerRef.current) {
      const container = containerRef.current;
      const target = amenitiesRef.current;
      const containerTop = container.getBoundingClientRect().top;
      const targetTop = target.getBoundingClientRect().top;
      const offset = targetTop - containerTop + container.scrollTop;

      container.scrollTo({
        top: offset,
        behavior: 'smooth',
      });
    }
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

  const getPreviewAmenities = (amenities: any[]) => {
    const preview: string[] = [];
    if (amenities) {
      for (const group of amenities) {
        for (const feature of group.features) {
          if (preview.length < 5) {
            preview.push(feature);
          } else {
            return preview;
          }
        }
      }
    }
    return preview;
  };

  const getTotalAmenitiesCount = (amenities: any[]) => {
    let count = 0;
    if (amenities) {
      for (const group of amenities) {
        count += group.features.length;
      }
    }
    return count;
  };

  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    };
  }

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
      {/* Main Container */}
      <Box
        sx={{
          maxWidth: '1400px',
          margin: '0 auto',
          px: { xs: 0, sm: 2, md: 3 },
          py: { xs: 2, md: 8 },
        }}
      >
        <Grid container spacing={{ xs: 2, md: 2 }} sx={{ alignItems: 'stretch' }}>
          {/* Hotel Media - Full Width */}
          <Grid
            size={{ xs: 12 }}
            sx={{
              order: { xs: 1, md: 1 },
            }}
          >
            <Box
              sx={{
                borderRadius: { xs: 0, md: 8 },
                my: { xs: -2, md: 0 },
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                transition: 'box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                },
              }}
            >
              {hotel?.images && <ImageGallery rawImages={hotel.images} hotelName={hotel.name ?? 'Hotel'} hotelHid={hid} />}
            </Box>

            {/* Hotel Header - Full Width */}
            <HotelPageHeader
              address={hotel.address}
              name={hotel.name ?? ''}
              rating={hotel.starRating}
              distanceFromCenter=""
              distanceFromLandmark=""
              priceFrom={roomPrice}
              isPriceLoading={roomPriceLoading}
              onShowRooms={scrollToRooms}
            />
          </Grid>

          {/* Content Section - Two Column Layout */}
          <Grid size={{ xs: 12, md: 12 }} sx={{ order: { xs: 5, md: 5 } }}>
            {/* Description */}
            <HotelDescription description={hotel?.description} />
          </Grid>

          {/* Amenities Preview */}
          <Grid size={{ xs: 12, md: 3 }} sx={{ order: { xs: 4, md: 3 } }}>
            {hotel?.amenities && hotel.amenities.length > 0 && (
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: { xs: 0, md: 3 },
                  border: '1px solid',
                  borderColor: 'divider',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 600,
                    mb: 1.5,
                    color: '#1f2937',
                    letterSpacing: '-0.003em',
                  }}
                >
                  Popular amenities
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, my: 1.5, flex: 1 }}>
                  {getPreviewAmenities(hotel?.amenities || []).map((amenity, index) => {
                    const Icon = getAmenityIcon(amenity);
                    return (
                      <Box
                        key={index}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.25,
                          color: '#6b7280',
                          fontSize: '0.875rem',
                          fontWeight: 500,
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            color: '#374151',
                          },
                        }}
                      >
                        <Box
                          sx={{
                            color: theme.palette.primary.main,
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'color 0.2s ease',
                          }}
                        >
                          <Icon />
                        </Box>
                        <span>{amenity}</span>
                      </Box>
                    );
                  })}
                </Box>
                <Button
                  onClick={scrollToAmenities}
                  fullWidth
                  sx={{
                    backgroundColor: '#f3f4f6',
                    color: '#6b7280',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    textTransform: 'none',
                    borderRadius: '8px',
                    py: 1,
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    border: '1px solid rgba(0, 0, 0, 0.05)',
                    '&:hover': {
                      backgroundColor: '#e5e7eb',
                      color: '#374151',
                    },
                  }}
                >
                  All amenities • {getTotalAmenitiesCount(hotel?.amenities || [])}
                </Button>
              </Box>
            )}
          </Grid>

          {/*  Map */}
          <Grid size={{ xs: 12, md: 5 }} sx={{ order: { xs: 4, md: 4 } }}>
            <Box sx={{ height: '100%' }}>
              <Suspense
                fallback={
                  <Skeleton
                    variant="rectangular"
                    width="100%"
                    height="100%"
                    sx={{ backgroundColor: '#fafafa', minHeight: 300, borderRadius: { xs: 0, md: 3 } }}
                  />
                }
              >
                <HotelMapPreview
                  hotelName={hotel.name ?? ''}
                  coordinates={[hotel.longitude, hotel.latitude]}
                  pointsOfInterest={hotel.pointsOfInterest}
                />
              </Suspense>
            </Box>
          </Grid>
          <Grid size={{ xs: 12 }} sx={{ order: { xs: 4, md: 4 } }} ref={roomsRef}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                gap: 2,
                mb: 3,
              }}
            >
              <Box
                sx={{
                  flex: { xs: '1 1 auto', md: '1 1 60%' },
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                  overflow: 'hidden',
                  mx: { xs: 1, md: 0 },
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                    borderRight: t => ({ xs: 'none', md: `1px solid ${t.palette.divider}` }),
                    borderBottom: t => ({ xs: `1px solid ${t.palette.divider}`, md: 'none' }),

                    borderColor: 'divider',
                  }}
                >
                  <AdaptiveDatePicker />
                </Box>
                <Box
                  sx={{
                    flex: 1,
                  }}
                >
                  <AdaptiveOccupancyPicker />
                </Box>
              </Box>
            </Box>
            <RoomAvailability
              hid={hid}
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
              searchId={searchId}
              onBook={hash => {
                // Save scroll position before navigating to payment
                saveCurrentPosition();

                // If onBook callback is provided (dialog flow), use it
                if (onBook) {
                  onBook(hash);
                } else {
                  // Otherwise, construct payment URL from current route (standalone flow)
                  const params = new URLSearchParams({ rateHash: hash });
                  navigate(`${location.pathname}/payment?${params.toString()}`);
                }
              }}
            />
          </Grid>
          {/* Hotel Policies Section - Full Width */}
          {hotel?.metapolicies?.hasAnyPolicies && (
            <Grid size={{ xs: 12, md: 12 }} sx={{ order: { xs: 6, md: 6 } }}>
              <HotelMetapolicies metapolicies={hotel.metapolicies} extraInfo={hotel.extraInfo} />
            </Grid>
          )}

          {/* Amenities Section - Full Width */}
          {hotel?.amenities && hotel.amenities.length > 0 && (
            <Grid size={{ xs: 12, md: 12 }} sx={{ order: { xs: 7, md: 7 } }} ref={amenitiesRef}>
              <HotelAmenities amenities={hotel.amenities} />
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
};

// Skeleton loader for better UX - matches actual HotelPage structure
const HotelPageSkeleton: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        overflow: 'auto',
      }}
    >
      {/* Main Container */}
      <Box
        sx={{
          maxWidth: '1400px',
          margin: '0 auto',
          px: { xs: 0, sm: 2, md: 3 },
          py: { xs: 2, md: 8 },
        }}
      >
        <Grid container spacing={{ xs: 2, md: 3 }} sx={{ alignItems: 'stretch' }}>
          {/* Hotel Media & Header - Full Width */}
          <Grid size={{ xs: 12 }} sx={{ order: { xs: 1, md: 1 } }}>
            {/* Image Gallery Skeleton */}
            <Box
              sx={{
                borderRadius: { xs: 0, md: 8 },
                my: { xs: -2, md: 0 },
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              }}
            >
              <Skeleton variant="rectangular" width="100%" height={450} sx={{ backgroundColor: '#fafafa' }} />
            </Box>

            {/* Hotel Header Skeleton */}
            <Box sx={{ pt: { xs: 3, md: 4 }, pb: 2 }}>
              {/* Star Rating */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Skeleton variant="rectangular" width={100} height={20} sx={{ borderRadius: 1, backgroundColor: '#fafafa' }} />
              </Box>

              {/* Hotel Name */}
              <Skeleton variant="text" width="70%" height={42} sx={{ mb: 1.5, borderRadius: 1.5, backgroundColor: '#fafafa' }} />

              {/* Address */}
              <Skeleton variant="text" width="50%" height={24} sx={{ mb: 3, borderRadius: 1, backgroundColor: '#fafafa' }} />

              {/* Price and Button Section */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Box>
                  <Skeleton variant="text" width={120} height={36} sx={{ borderRadius: 1.5, backgroundColor: '#fafafa' }} />
                  <Skeleton variant="text" width={80} height={20} sx={{ borderRadius: 1, backgroundColor: '#fafafa', mt: 0.5 }} />
                </Box>
                <Skeleton variant="rectangular" width={140} height={44} sx={{ borderRadius: 2, backgroundColor: '#fafafa' }} />
              </Box>
            </Box>
          </Grid>

          {/* Description Section */}
          <Grid size={{ xs: 12, md: 12 }} sx={{ order: { xs: 5, md: 5 } }}>
            <Box sx={{ mb: 3 }}>
              <Skeleton variant="text" width={200} height={32} sx={{ mb: 2, borderRadius: 1.5, backgroundColor: '#fafafa' }} />
              <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1, borderRadius: 1, backgroundColor: '#fafafa' }} />
              <Skeleton variant="text" width="95%" height={20} sx={{ mb: 1, borderRadius: 1, backgroundColor: '#fafafa' }} />
              <Skeleton variant="text" width="85%" height={20} sx={{ borderRadius: 1, backgroundColor: '#fafafa' }} />
            </Box>
          </Grid>

          {/* Amenities Preview Card */}
          <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 4, md: 3 } }}>
            <Box
              sx={{
                p: 2.5,
                borderRadius: { xs: 0, md: 3 },
                border: '1px solid rgba(0, 0, 0, 0.05)',
                backgroundColor: '#ffffff',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Skeleton variant="text" width={160} height={24} sx={{ mb: 1.5, borderRadius: 1, backgroundColor: '#fafafa' }} />
              <Box sx={{ flex: 1, mb: 2 }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
                    <Skeleton variant="circular" width={20} height={20} sx={{ flexShrink: 0, backgroundColor: '#fafafa' }} />
                    <Skeleton variant="text" width={`${60 + i * 5}%`} height={18} sx={{ borderRadius: 1, backgroundColor: '#fafafa' }} />
                  </Box>
                ))}
              </Box>
              <Skeleton variant="rectangular" width="100%" height={40} sx={{ borderRadius: 2, backgroundColor: '#fafafa' }} />
            </Box>
          </Grid>

          {/* Map Preview */}
          <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 4, md: 4 } }}>
            <Box
              sx={{
                borderRadius: { xs: 0, md: 3 },
                overflow: 'hidden',
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
                height: '100%',
              }}
            >
              <Skeleton variant="rectangular" width="100%" height="100%" sx={{ backgroundColor: '#fafafa', minHeight: 300 }} />
            </Box>
          </Grid>

          {/* Date/Occupancy Pickers & Room Availability */}
          <Grid size={{ xs: 12 }} sx={{ order: { xs: 4, md: 4 } }}>
            {/* Date/Occupancy Pickers */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                gap: 2,
                mb: 3,
              }}
            >
              <Box
                sx={{
                  flex: { xs: '1 1 auto', md: '1 1 60%' },
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                  overflow: 'hidden',
                  mx: { xs: 1, md: 0 },
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                    p: 2,
                    borderRight: t => ({ xs: 'none', md: `1px solid ${t.palette.divider}` }),
                    borderBottom: t => ({ xs: `1px solid ${t.palette.divider}`, md: 'none' }),
                  }}
                >
                  <Skeleton variant="text" width={100} height={20} sx={{ mb: 1, borderRadius: 1, backgroundColor: '#fafafa' }} />
                  <Skeleton variant="text" width={150} height={28} sx={{ borderRadius: 1, backgroundColor: '#fafafa' }} />
                </Box>
                <Box sx={{ flex: 1, p: 2 }}>
                  <Skeleton variant="text" width={100} height={20} sx={{ mb: 1, borderRadius: 1, backgroundColor: '#fafafa' }} />
                  <Skeleton variant="text" width={120} height={28} sx={{ borderRadius: 1, backgroundColor: '#fafafa' }} />
                </Box>
              </Box>
            </Box>

            {/* Room Availability */}
            <RoomAvailabilitySkeleton />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default HotelPage;
