import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography, Card, Button, Skeleton, Chip, useMediaQuery, useTheme, Stack, Divider } from '@mui/material';
import { Bed, Bath, ChevronDown, Camera, Utensils, CheckCircle2, AlertCircle } from 'lucide-react';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';
import { getRoomAvailability } from '../../api/hotelApi';
import { RoomAvailabilityDto } from '../../types/RoomAvailabilityDto';
import { RoomOccupancyConfig } from '../../types/general';
import BedQuestionIcon from '../shared/BedQuestionIcon';

interface RoomAvailabilityProps {
  hid: number;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
  onBook?: (hash: string, roomName: string, price: string) => void;
}

export const RoomAvailability: React.FC<RoomAvailabilityProps> = ({ hid, checkIn, checkOut, guests, onBook }) => {
  const [roomsData, setRoomsData] = useState<RoomAvailabilityDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedRooms, setExpandedRooms] = useState<Set<number>>(new Set());
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const lightboxRef = useRef<PhotoSwipeLightbox | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hid || !checkIn || !checkOut) return;

    let abort = false;
    setLoading(true);

    getRoomAvailability({ hid, checkin: checkIn, checkout: checkOut, guests })
      .then(data => {
        if (abort) return;
        setRoomsData(data);
      })
      .catch(err => console.error('Failed to fetch room availability:', err))
      .finally(() => !abort && setLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests]);

  // Initialize PhotoSwipe
  useEffect(() => {
    if (!galleryRef.current || !roomsData?.roomsAvailable) return;

    lightboxRef.current = new PhotoSwipeLightbox({
      gallery: galleryRef.current,
      children: 'a',
      pswpModule: () => import('photoswipe'),
      padding: { top: 50, bottom: 50, left: 50, right: 50 },
      bgOpacity: 0.95,
      loop: true,
      zoom: true,
      showHideAnimationType: 'fade',
    });

    lightboxRef.current.init();

    return () => {
      if (lightboxRef.current) {
        lightboxRef.current.destroy();
        lightboxRef.current = null;
      }
    };
  }, [roomsData]);

  const toggleRoomExpansion = useCallback((index: number) => {
    setExpandedRooms(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(index)) {
        newExpanded.delete(index);
      } else {
        newExpanded.add(index);
      }
      return newExpanded;
    });
  }, []);

  const handleBookRate = useCallback(
    (roomIndex: number, rateIndex: number) => {
      if (!roomsData?.roomsAvailable) return;

      const room = roomsData.roomsAvailable[roomIndex];
      const rate = room.rates[rateIndex];

      if (onBook) {
        onBook(rate.hash, room.roomName, rate.net);
      }
    },
    [roomsData, onBook],
  );

  if (loading) {
    return <RoomAvailabilitySkeleton />;
  }

  if (!roomsData || !roomsData.roomsAvailable || roomsData.roomsAvailable.length === 0) {
    return (
      <Box
        sx={{
          p: 6,
          textAlign: 'center',
          backgroundColor: '#fafafa',
          borderRadius: 3,
          border: '1px solid #e5e7eb',
        }}
      >
        <Typography variant="h6" sx={{ color: '#6b7280', fontWeight: 600, mb: 1 }}>
          No rooms available
        </Typography>
        <Typography variant="body2" sx={{ color: '#9ca3af' }}>
          Please try different dates or check back later
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }} ref={galleryRef}>
      {/* Header */}
      <Box sx={{ mb: 4, px: { xs: 2, md: 0 } }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            color: '#1a1a1a',
            fontSize: { xs: '1.5rem', md: '1.75rem' },
            mb: 0.5,
          }}
        >
          Available rooms
        </Typography>
        <Typography variant="body2" sx={{ color: '#6b6b6b' }}>
          {roomsData.roomsAvailable.length} {roomsData.roomsAvailable.length === 1 ? 'option' : 'options'} found
        </Typography>
      </Box>

      {/* Room Cards */}
      <Stack spacing={3}>
        {roomsData.roomsAvailable.map((room, roomIndex) => {
          const isExpanded = expandedRooms.has(roomIndex);
          const hasImages = room.images && room.images.length > 0;
          const bestRate = room.rates[0];

          return (
            <Card
              key={roomIndex}
              sx={{
                borderRadius: { xs: 0, md: 3 },
                border: '1px solid #e5e7eb',
                backgroundColor: '#ffffff',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                transition: 'all 0.2s ease',
                overflow: 'hidden',
                '&:hover': {
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  transform: { xs: 'none', md: 'translateY(-2px)' },
                },
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: hasImages ? '280px 1fr' : '1fr' },
                  gap: 0,
                }}
              >
                {/* Image Gallery */}
                {hasImages && (
                  <Box
                    sx={{
                      position: 'relative',
                      width: '100%',
                      height: { xs: 220, md: 240 },
                      overflow: 'hidden',
                      backgroundColor: '#f5f5f5',
                      cursor: 'zoom-in',
                    }}
                  >
                    <a
                      href={room.images[0]?.replace('{size}', '1920x1080')}
                      data-pswp-width="1920"
                      data-pswp-height="1080"
                      rel="noreferrer"
                      style={{ display: 'block', width: '100%', height: '100%' }}
                    >
                      <Box
                        component="img"
                        src={room.images[0]?.replace('{size}', 'x500')}
                        alt={room.roomName}
                        loading="lazy"
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 0.3s ease',
                          '&:hover': {
                            transform: 'scale(1.05)',
                          },
                        }}
                        onError={e => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>';
                        }}
                      />
                    </a>

                    {/* Photo Count Badge */}
                    <Chip
                      icon={<Camera size={14} />}
                      label={`${room.images.length} ${room.images.length === 1 ? 'photo' : 'photos'}`}
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 12,
                        left: 12,
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(8px)',
                        fontWeight: 500,
                        fontSize: '0.75rem',
                        height: 28,
                        '& .MuiChip-icon': {
                          color: '#6b7280',
                        },
                      }}
                    />

                    {/* Hidden images for PhotoSwipe */}
                    {room.images.slice(1).map((img, idx) => (
                      <a
                        key={idx}
                        href={img.replace('{size}', '1920x1080')}
                        data-pswp-width="1920"
                        data-pswp-height="1080"
                        rel="noreferrer"
                        style={{ display: 'none' }}
                      >
                        <img src={img.replace('{size}', 'x500')} alt={`${room.roomName} ${idx + 2}`} />
                      </a>
                    ))}
                  </Box>
                )}

                {/* Room Content */}
                <Box sx={{ p: { xs: 2.5, md: 3 } }}>
                  {/* Room Name & Bathroom */}
                  <Box sx={{ mb: 2.5 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#1a1a1a',
                        fontSize: { xs: '1.125rem', md: '1.25rem' },
                        mb: 1,
                        lineHeight: 1.3,
                      }}
                    >
                      {room.roomName}
                    </Typography>

                    {room.bathroom && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: '#6b6b6b' }}>
                        <Bath size={16} />
                        <Typography variant="body2">{room.bathroom}</Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Best Rate Preview (when collapsed) */}
                  {!isExpanded && bestRate && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: { xs: 2, sm: 3 },
                        alignItems: { xs: 'stretch', sm: 'center' },
                        justifyContent: 'space-between',
                        p: 2.5,
                        backgroundColor: '#fafafa',
                        borderRadius: 2,
                        border: '1px solid #e5e7eb',
                      }}
                    >
                      {/* Rate Details */}
                      <Box sx={{ flex: 1 }}>
                        {/* Bedding */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                          {bestRate.bedding ? <Bed size={18} style={{ color: '#6b7280' }} /> : <BedQuestionIcon size="small" />}
                          <Typography variant="body2" sx={{ fontWeight: 500, color: '#374151' }}>
                            {bestRate.bedding || 'Various bed types'}
                          </Typography>
                        </Box>

                        {/* Amenities */}
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {bestRate.freeCancellation && (
                            <Chip
                              icon={<CheckCircle2 size={12} />}
                              label="Free cancellation"
                              size="small"
                              sx={{
                                backgroundColor: '#ebf5ed',
                                color: '#1e7e34',
                                border: '1px solid #c3e6cb',
                                fontWeight: 500,
                                fontSize: '0.75rem',
                                height: 24,
                              }}
                            />
                          )}

                          {bestRate.meal && bestRate.meal !== 'nomeal' && (
                            <Chip
                              icon={<Utensils size={12} />}
                              label={bestRate.meal.charAt(0).toUpperCase() + bestRate.meal.slice(1)}
                              size="small"
                              sx={{
                                backgroundColor: '#f0f9ff',
                                color: '#0369a1',
                                border: '1px solid #bae6fd',
                                fontWeight: 500,
                                fontSize: '0.75rem',
                                height: 24,
                              }}
                            />
                          )}

                          {bestRate.allotment <= 5 && (
                            <Chip
                              icon={<AlertCircle size={12} />}
                              label={`Only ${bestRate.allotment} left`}
                              size="small"
                              sx={{
                                backgroundColor: '#fff3f0',
                                color: '#d4111e',
                                border: '1px solid #fecaca',
                                fontWeight: 500,
                                fontSize: '0.75rem',
                                height: 24,
                              }}
                            />
                          )}
                        </Stack>
                      </Box>

                      {/* Price & CTA */}
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'row', sm: 'row' },
                          alignItems: 'center',
                          justifyContent: { xs: 'space-between', sm: 'flex-end' },
                          gap: 2,
                        }}
                      >
                        {/* Price */}
                        <Box sx={{ textAlign: 'right' }}>
                          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, justifyContent: 'flex-end' }}>
                            <Typography sx={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: 500 }}>EUR</Typography>
                            <Typography
                              sx={{
                                fontSize: { xs: '1.75rem', md: '2rem' },
                                fontWeight: 700,
                                color: '#1a1a1a',
                                lineHeight: 1,
                                letterSpacing: '-0.02em',
                              }}
                            >
                              {bestRate.net}
                            </Typography>
                          </Box>
                          <Typography variant="caption" sx={{ color: '#9ca3af', display: 'block', mt: 0.5 }}>
                            per night
                          </Typography>
                        </Box>

                        {/* Book Button */}
                        <Button
                          variant="contained"
                          size="large"
                          onClick={() => handleBookRate(roomIndex, 0)}
                          disabled={!onBook}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 600,
                            fontSize: '0.9375rem',
                            px: 3,
                            py: 1.5,
                            borderRadius: 2,
                            minWidth: { xs: 100, sm: 120 },
                            backgroundColor: '#0071c2',
                            boxShadow: 'none',
                            '&:hover': {
                              backgroundColor: '#005999',
                              boxShadow: '0 4px 12px rgba(0, 113, 194, 0.3)',
                            },
                            '&:disabled': {
                              backgroundColor: '#e5e7eb',
                              color: '#9ca3af',
                            },
                          }}
                        >
                          Reserve
                        </Button>
                      </Box>
                    </Box>
                  )}

                  {/* Cancellation Policy Notice */}
                  {!isExpanded && bestRate?.cancellationPolicy?.freeCancellationBefore && (
                    <Box
                      sx={{
                        mt: 2,
                        p: 1.5,
                        backgroundColor: '#f0f9ff',
                        borderRadius: 1.5,
                        border: '1px solid #bae6fd',
                      }}
                    >
                      <Typography sx={{ fontSize: '0.8125rem', color: '#0369a1', lineHeight: 1.5, fontWeight: 500 }}>
                        Free cancellation until{' '}
                        {new Date(bestRate.cancellationPolicy.freeCancellationBefore).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>
                  )}

                  {/* Show More Rates Button */}
                  {room.rates.length > 1 && (
                    <Divider sx={{ my: 2.5 }}>
                      <Button
                        onClick={() => toggleRoomExpansion(roomIndex)}
                        endIcon={
                          <ChevronDown
                            size={18}
                            style={{
                              transition: 'transform 0.2s ease',
                              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                            }}
                          />
                        }
                        sx={{
                          color: '#0071c2',
                          fontWeight: 500,
                          fontSize: '0.875rem',
                          textTransform: 'none',
                          '&:hover': {
                            backgroundColor: 'rgba(0, 113, 194, 0.08)',
                          },
                        }}
                      >
                        {isExpanded ? 'Show less' : `Show all ${room.rates.length} rate options`}
                      </Button>
                    </Divider>
                  )}

                  {/* Expanded Rate Options */}
                  {isExpanded && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#374151', mb: 2, fontSize: '0.9375rem' }}>
                        All rate options
                      </Typography>

                      <Stack spacing={1.5}>
                        {room.rates.map((rate, rateIndex) => (
                          <Box
                            key={rateIndex}
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: { xs: '1fr', sm: '1fr auto auto' },
                              gap: 2,
                              p: 2,
                              backgroundColor: '#fafafa',
                              borderRadius: 2,
                              border: '1px solid #e5e7eb',
                              transition: 'all 0.2s ease',
                              alignItems: 'center',
                              '&:hover': {
                                borderColor: '#0071c2',
                                backgroundColor: '#f9fafb',
                              },
                            }}
                          >
                            {/* Rate Details */}
                            <Box>
                              {/* Bedding */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                {rate.bedding ? <Bed size={16} style={{ color: '#6b7280' }} /> : <BedQuestionIcon size="small" />}
                                <Typography variant="body2" sx={{ fontWeight: 500, color: '#374151' }}>
                                  {rate.bedding || 'Various bed types'}
                                </Typography>
                              </Box>

                              {/* Amenities */}
                              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                {rate.freeCancellation && (
                                  <Chip
                                    icon={<CheckCircle2 size={11} />}
                                    label="Free cancellation"
                                    size="small"
                                    sx={{
                                      backgroundColor: '#ebf5ed',
                                      color: '#1e7e34',
                                      border: '1px solid #c3e6cb',
                                      fontWeight: 500,
                                      fontSize: '0.6875rem',
                                      height: 22,
                                    }}
                                  />
                                )}

                                {rate.meal && rate.meal !== 'nomeal' && (
                                  <Chip
                                    icon={<Utensils size={11} />}
                                    label={rate.meal.charAt(0).toUpperCase() + rate.meal.slice(1)}
                                    size="small"
                                    sx={{
                                      backgroundColor: '#f0f9ff',
                                      color: '#0369a1',
                                      border: '1px solid #bae6fd',
                                      fontWeight: 500,
                                      fontSize: '0.6875rem',
                                      height: 22,
                                    }}
                                  />
                                )}

                                <Chip
                                  label={`${rate.allotment} left`}
                                  size="small"
                                  sx={{
                                    backgroundColor: rate.allotment <= 3 ? '#fff3f0' : '#f0fdf4',
                                    color: rate.allotment <= 3 ? '#d4111e' : '#15803d',
                                    border: rate.allotment <= 3 ? '1px solid #fecaca' : '1px solid #bbf7d0',
                                    fontWeight: 500,
                                    fontSize: '0.6875rem',
                                    height: 22,
                                  }}
                                />
                              </Stack>

                              {/* Cancellation Policy */}
                              {rate.cancellationPolicy?.freeCancellationBefore && (
                                <Typography sx={{ fontSize: '0.75rem', color: '#6b7280', mt: 1 }}>
                                  Free cancellation until{' '}
                                  {new Date(rate.cancellationPolicy.freeCancellationBefore).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </Typography>
                              )}
                            </Box>

                            {/* Price */}
                            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
                                <Typography sx={{ fontSize: '0.8125rem', color: '#6b7280', fontWeight: 500 }}>EUR</Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: '1.5rem', sm: '1.625rem' },
                                    fontWeight: 700,
                                    color: '#1a1a1a',
                                    lineHeight: 1,
                                    letterSpacing: '-0.02em',
                                  }}
                                >
                                  {rate.net}
                                </Typography>
                              </Box>
                              <Typography variant="caption" sx={{ color: '#9ca3af' }}>
                                per night
                              </Typography>
                            </Box>

                            {/* CTA */}
                            <Button
                              variant="contained"
                              size="medium"
                              onClick={() => handleBookRate(roomIndex, rateIndex)}
                              disabled={!onBook}
                              sx={{
                                textTransform: 'none',
                                fontWeight: 600,
                                fontSize: '0.875rem',
                                px: 2.5,
                                py: 1.25,
                                borderRadius: 2,
                                minWidth: 100,
                                backgroundColor: '#0071c2',
                                boxShadow: 'none',
                                justifySelf: { xs: 'stretch', sm: 'auto' },
                                '&:hover': {
                                  backgroundColor: '#005999',
                                  boxShadow: '0 4px 12px rgba(0, 113, 194, 0.3)',
                                },
                                '&:disabled': {
                                  backgroundColor: '#e5e7eb',
                                  color: '#9ca3af',
                                },
                              }}
                            >
                              Reserve
                            </Button>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )}
                </Box>
              </Box>
            </Card>
          );
        })}
      </Stack>
    </Box>
  );
};

const RoomAvailabilitySkeleton: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box sx={{ width: '100%' }}>
      <Skeleton variant="text" width={200} height={40} sx={{ mb: 3, borderRadius: 1 }} />
      {[1, 2, 3].map(i => (
        <Card key={i} sx={{ mb: 3, borderRadius: { xs: 0, md: 3 }, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '280px 1fr' },
              gap: 0,
            }}
          >
            <Skeleton variant="rectangular" width="100%" height={isMobile ? 220 : 240} sx={{ flexShrink: 0 }} />
            <Box sx={{ p: 3 }}>
              <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2, borderRadius: 1 }} />
              <Skeleton variant="text" width="40%" height={20} sx={{ mb: 3, borderRadius: 1 }} />
              <Skeleton variant="rectangular" width="100%" height={100} sx={{ borderRadius: 2 }} />
            </Box>
          </Box>
        </Card>
      ))}
    </Box>
  );
};

export default RoomAvailability;
