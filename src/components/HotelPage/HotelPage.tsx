import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid, Card, Button, Divider, Skeleton, Rating, useTheme, useMediaQuery, Tabs, Tab, Paper } from '@mui/material';

import { useParams } from 'react-router-dom';
import { getHotelPage } from '../../api/hotelApi';
import HotelMapPreview from './LocationMap';
import { HotelPageDto } from '../../types/hotelPageDto';
import { DescriptionItem, RoomOccupancyConfig } from '../../types/general';
import ImageGallery from './ImageGallery';
import HotelPageHeader from './HotelPageHeader';
import { RoomAvailability } from './RoomAvailability';
import HotelAmenities from './HotelAmenities';
import { getAmenityIcon } from '../../utils/amenityIconMapping';

interface HotelPageProps {
  onBack?: () => void;
  onBook?: (rate: any) => Promise<any>;
  onPaymentReady?: () => void;
  loading?: boolean;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
}

const HotelPage: React.FC<HotelPageProps> = ({ onBack, onBook, onPaymentReady, checkIn, checkOut, guests }) => {
  const { hotelId } = useParams<{
    hotelId: string;
  }>();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [expandedRoom, setExpandedRoom] = useState<number | null>(null);
  const [hotel, setHotel] = useState<HotelPageDto>();
  const [roomsInfo, setRoomsInfo] = useState<Map<string, { description: string }>>();
  const hid = Number(hotelId);
  const [loading, setLoading] = useState(false);
  const [selectedRate, setSelectedRate] = useState<any | undefined>();
  const [value, setValue] = useState<number>();
  const amenitiesRef = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hotelId) {
      setHotel(undefined);
      return;
    }

    const hid = Number(hotelId);
    if (Number.isNaN(hid) || !checkIn || !checkOut) return;

    let abort = false;
    setLoading(true);
    getHotelPage({
      hid,
      checkin: checkIn,
      checkout: checkOut,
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
  }, [hotelId, checkIn, checkOut]);

  if (loading || !hotel) {
    console.log(loading, hotel);
    return <HotelPageSkeleton />;
  }

  const handleExpandRoom = (roomId: number) => {
    setExpandedRoom(expandedRoom === roomId ? null : roomId);
  };

  const handleBooking = () => {
    if (selectedRate) {
      // Pass selected rate info to booking callback
      onBook?.(selectedRate);
    }
  };
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const scrollToAmenities = () => {
    amenitiesRef.current?.scrollIntoView({ behavior: 'smooth' });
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
        color: 'text.primary',
        backgroundColor: '#fafbfc',
        minHeight: '100vh',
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
        <Grid container spacing={{ xs: 2, md: 3 }}>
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
              {hotel?.images && <ImageGallery rawImages={hotel.images} hotelName={hotel.name ?? 'Hotel'} />}
            </Box>
          </Grid>

          {/* Hotel Header - Full Width */}
          <Grid size={{ xs: 12 }} sx={{ order: { xs: 2, md: 2 } }}>
            <Box
              sx={{
                borderRadius: { xs: 0, md: 3 },
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
              }}
            >
              <HotelPageHeader
                address={hotel.address}
                name={hotel.name ?? ''}
                rating={hotel.starRating}
                distanceFromCenter=""
                distanceFromLandmark=""
                priceFrom={parseInt('0')}
              />
            </Box>
          </Grid>

          {/* Content Section - Two Column Layout */}
          <Grid size={{ xs: 12, md: 8 }} sx={{ order: { xs: 3, md: 3 } }}>
            {/* Description */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5, md: 3 },
                borderRadius: { xs: 0, md: 3 },
                border: '1px solid rgba(0, 0, 0, 0.05)',
                backgroundColor: '#ffffff',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 600,
                  mb: 2,
                  color: '#1f2937',
                  letterSpacing: '-0.005em',
                  fontSize: { xs: '1.25rem', md: '1.5rem' },
                }}
              >
                About this property
              </Typography>

              {Array.isArray(hotel?.description) && hotel.description.length > 0 ? (
                hotel.description.map((d: DescriptionItem, index) => (
                  <Box key={index} mb={2.5}>
                    {/* Title */}
                    <Typography
                      variant="h6"
                      sx={{
                        color: '#374151',
                        fontWeight: 600,
                        mb: 1,
                        fontSize: '1rem',
                        letterSpacing: '-0.003em',
                      }}
                    >
                      {d.title}
                    </Typography>

                    {/* Paragraphs */}
                    {d.paragraphs.map((p, pIndex) => (
                      <Typography
                        key={pIndex}
                        variant="body2"
                        sx={{
                          color: '#6b7280',
                          lineHeight: 1.7,
                          mb: 1,
                          fontSize: '0.9375rem',
                          letterSpacing: '0.2px',
                        }}
                      >
                        {p}
                      </Typography>
                    ))}
                  </Box>
                ))
              ) : (
                <Typography
                  variant="body2"
                  sx={{
                    color: '#9ca3af',
                    lineHeight: 1.7,
                    fontSize: '0.9375rem',
                  }}
                >
                  No description available for this hotel.
                </Typography>
              )}
            </Paper>
          </Grid>

          {/* Sidebar - Map & Amenities Preview */}
          <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 4, md: 3 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Map Preview */}
              <Box
                sx={{
                  borderRadius: { xs: 0, md: 3 },
                  overflow: 'hidden',
                  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                  },
                }}
              >
                <HotelMapPreview hotelName={hotel.name ?? ''} coordinates={[hotel.longitude, hotel.latitude]} />
              </Box>

              {/* Amenities Preview */}
              {hotel?.amenities && hotel.amenities.length > 0 && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: { xs: 0, md: 3 },
                    border: '1px solid rgba(0, 0, 0, 0.05)',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 600,
                      mb: 1.5,
                      color: '#1f2937',
                      fontSize: '0.95rem',
                      letterSpacing: '-0.003em',
                    }}
                  >
                    Popular amenities
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mb: 2 }}>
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
            </Box>
          </Grid>
          <Grid size={{ xs: 12 }} sx={{ order: { xs: 5, md: 4 } }}>
            <RoomAvailability
              hid={hid}
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
              onBook={async (hash, roomName, price) => {
                // Call the prebook API
                if (onBook) {
                  try {
                    await onBook({ hash });
                    // After successful prebook, navigate to payment
                    onPaymentReady?.();
                  } catch (error) {
                    console.error('Booking failed:', error);
                  }
                }
              }}
            />
          </Grid>
          {/* Amenities Section - Full Width */}
          {hotel?.amenities && hotel.amenities.length > 0 && (
            <Grid size={{ xs: 12 }} sx={{ order: { xs: 5, md: 4 } }} ref={amenitiesRef}>
              <HotelAmenities amenities={hotel.amenities} />
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
};

// Skeleton loader for better UX
const HotelPageSkeleton: React.FC = () => (
  <Box sx={{ py: 2 }}>
    <Box display="flex" alignItems="center" mb={2}>
      <Skeleton variant="circular" width={40} height={40} />
      <Skeleton width={150} height={30} sx={{ ml: 1 }} />
    </Box>

    <Skeleton variant="text" width="60%" height={40} />
    <Skeleton variant="text" width="40%" height={20} />

    <Grid container spacing={3} mt={2}>
      <Grid size={{ xs: 12, md: 7 }}>
        <Skeleton variant="rectangular" height={400} />
        <Box display="flex" gap={1} mt={1}>
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} variant="rectangular" width={80} height={80} />
          ))}
        </Box>
      </Grid>
      <Grid size={{ xs: 12, md: 5 }}>
        <Skeleton variant="rectangular" height={300} />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <Skeleton variant="text" width="30%" height={30} />
        <Skeleton variant="text" height={100} />
      </Grid>
    </Grid>
  </Box>
);

export default HotelPage;
