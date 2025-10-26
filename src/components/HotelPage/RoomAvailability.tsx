import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography, Card, CardContent, Button, Skeleton, Chip, useMediaQuery, useTheme } from '@mui/material';
import { Bed, Bath, ChevronDown, ChevronUp, Expand } from 'lucide-react';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';
import { getRoomAvailability } from '../../api/hotelApi';
import { RoomAvailabilityDto } from '../../types/RoomAvailabilityDto';
import { RoomOccupancyConfig } from '../../types/general';

interface RoomAvailabilityProps {
  hid: number;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
}

export const RoomAvailability: React.FC<RoomAvailabilityProps> = ({ hid, checkIn, checkOut, guests }) => {
  const [roomsData, setRoomsData] = useState<RoomAvailabilityDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedRooms, setExpandedRooms] = useState<Set<number>>(new Set());
  const [selectedRoomIndex, setSelectedRoomIndex] = useState<number | null>(null);
  const [selectedRateIndex, setSelectedRateIndex] = useState<number | null>(null);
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
        if (data.roomsAvailable && data.roomsAvailable.length > 0) {
          setSelectedRoomIndex(0);
          if (data.roomsAvailable[0].rates.length > 0) {
            setSelectedRateIndex(0);
          }
        }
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

  const handleRoomSelect = useCallback((roomIndex: number, rateIndex: number) => {
    setSelectedRoomIndex(roomIndex);
    setSelectedRateIndex(rateIndex);
  }, []);

  if (loading) {
    return <RoomAvailabilitySkeleton />;
  }

  if (!roomsData || !roomsData.roomsAvailable || roomsData.roomsAvailable.length === 0) {
    return (
      <Box
        sx={{
          p: 4,
          textAlign: 'center',
          backgroundColor: '#ffffff',
          borderRadius: { xs: 0, md: 3 },
          border: '1px solid rgba(0, 0, 0, 0.05)',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        }}
      >
        <Typography variant="h6" sx={{ color: '#6b7280', fontWeight: 500, mb: 1 }}>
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
      <Typography
        variant="h5"
        sx={{
          fontWeight: 600,
          mb: 3,
          color: '#1f2937',
          letterSpacing: '-0.005em',
          fontSize: { xs: '1.25rem', md: '1.5rem' },
          px: { xs: 2, md: 0 },
        }}
      >
        Available rooms
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {roomsData.roomsAvailable.map((room, roomIndex) => {
          const isExpanded = expandedRooms.has(roomIndex);
          const hasImages = room.images && room.images.length > 0;

          return (
            <Card
              key={roomIndex}
              sx={{
                borderRadius: { xs: 0, md: 3 },
                border: '1px solid rgba(0, 0, 0, 0.06)',
                backgroundColor: '#ffffff',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                overflow: 'hidden',
                '&:hover': {
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                  borderColor: 'rgba(0, 0, 0, 0.1)',
                },
              }}
            >
              <CardContent
                sx={{
                  p: { xs: 2, sm: 2.5, md: 3 },
                  '&:last-child': { pb: { xs: 2, sm: 2.5, md: 3 } },
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    gap: 3,
                    mb: 3,
                  }}
                >
                  {/* Room Image with PhotoSwipe */}
                  {hasImages && (
                    <Box
                      sx={{
                        position: 'relative',
                        width: { xs: '100%', md: 280 },
                        height: { xs: 200, md: 180 },
                        flexShrink: 0,
                        borderRadius: 2,
                        overflow: 'hidden',
                        backgroundColor: '#f3f4f6',
                        border: '1px solid rgba(0, 0, 0, 0.05)',
                      }}
                    >
                      <a
                        href={room.images[0]?.replace('{size}', '1920x1080')}
                        data-pswp-width="1080"
                        data-pswp-height="1920"
                        rel="noreferrer"
                        style={{ display: 'block', width: '100%', height: '100%', cursor: 'zoom-in' }}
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

                      {/* Zoom Indicator */}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          backgroundColor: 'rgba(0, 0, 0, 0.6)',
                          color: '#ffffff',
                          p: 0.75,
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          pointerEvents: 'none',
                          backdropFilter: 'blur(4px)',
                        }}
                      >
                        <Expand size={14} />
                        <Typography sx={{ fontSize: '0.75rem', fontWeight: 500 }}>{room.images.length}</Typography>
                      </Box>

                      {/* Hidden images for PhotoSwipe gallery */}
                      {room.images.slice(1).map((img, idx) => (
                        <a key={idx} href={img.replace('{size}', 'x1920')} target="_blank" rel="noreferrer" style={{ display: 'none' }}>
                          <img src={img.replace('{size}', 'x500')} alt={`${room.roomName} ${idx + 2}`} />
                        </a>
                      ))}
                    </Box>
                  )}

                  {/* Room Info */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#1f2937',
                        mb: 1.5,
                        fontSize: { xs: '1.1rem', md: '1.25rem' },
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {room.roomName}
                    </Typography>

                    {room.bathroom && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.75,
                          color: '#6b7280',
                          fontSize: '0.875rem',
                          mb: 2,
                        }}
                      >
                        <Bath size={16} />
                        <span>{room.bathroom}</span>
                      </Box>
                    )}

                    {!isExpanded && room.rates.length > 0 && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'column', sm: 'row' },
                          alignItems: { xs: 'flex-start', sm: 'center' },
                          justifyContent: 'space-between',
                          gap: 2,
                          p: 2,
                          backgroundColor: '#f9fafb',
                          borderRadius: 2,
                          border: '1px solid rgba(0, 0, 0, 0.05)',
                        }}
                      >
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Bed size={16} style={{ color: '#6b7280' }} />
                            <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>
                              {room.rates[0].bedding}
                            </Typography>
                          </Box>
                          <Typography sx={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                            {room.rates[0].allotment} room{room.rates[0].allotment !== 1 ? 's' : ''} left
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                          <Typography
                            sx={{
                              fontSize: '1.5rem',
                              fontWeight: 700,
                              color: '#1f2937',
                              letterSpacing: '-0.02em',
                            }}
                          >
                            EUR {room.rates[0].net}
                          </Typography>
                          <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>per night</Typography>
                        </Box>
                      </Box>
                    )}

                    {room.rates.length > 1 && (
                      <Button
                        onClick={() => toggleRoomExpansion(roomIndex)}
                        endIcon={isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        sx={{
                          mt: 2,
                          color: '#3b82f6',
                          fontWeight: 500,
                          fontSize: '0.875rem',
                          textTransform: 'none',
                          padding: '6px 12px',
                          '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.04)' },
                        }}
                      >
                        {isExpanded ? 'Show less' : `Show all ${room.rates.length} rate options`}
                      </Button>
                    )}
                  </Box>
                </Box>

                {/* Expanded Rates */}
                {isExpanded && (
                  <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(0, 0, 0, 0.06)' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#374151', mb: 2, fontSize: '0.9rem' }}>
                      Rate options
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {room.rates.map((rate, rateIndex) => {
                        const isSelected = selectedRoomIndex === roomIndex && selectedRateIndex === rateIndex;
                        return (
                          <Box
                            key={rateIndex}
                            onClick={() => handleRoomSelect(roomIndex, rateIndex)}
                            sx={{
                              display: 'flex',
                              flexDirection: { xs: 'column', sm: 'row' },
                              alignItems: { xs: 'flex-start', sm: 'center' },
                              justifyContent: 'space-between',
                              gap: 2,
                              p: 2,
                              backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.04)' : '#f9fafb',
                              borderRadius: 2,
                              border: `1.5px solid ${isSelected ? '#3b82f6' : 'rgba(0, 0, 0, 0.05)'}`,
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              '&:hover': {
                                backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.06)' : '#f3f4f6',
                                borderColor: isSelected ? '#3b82f6' : 'rgba(0, 0, 0, 0.1)',
                              },
                            }}
                          >
                            <Box sx={{ flex: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                <Bed size={16} style={{ color: '#6b7280' }} />
                                <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>{rate.bedding}</Typography>
                              </Box>
                              <Chip
                                label={`${rate.allotment} left`}
                                size="small"
                                sx={{
                                  backgroundColor: rate.allotment <= 3 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                  color: rate.allotment <= 3 ? '#dc2626' : '#059669',
                                  fontWeight: 600,
                                  fontSize: '0.75rem',
                                  height: 22,
                                }}
                              />
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: { xs: 'row', sm: 'column' },
                                alignItems: { xs: 'center', sm: 'flex-end' },
                                justifyContent: 'space-between',
                                gap: { xs: 2, sm: 0 },
                                width: { xs: '100%', sm: 'auto' },
                              }}
                            >
                              <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                                <Typography
                                  sx={{
                                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                                    fontWeight: 700,
                                    color: '#1f2937',
                                    letterSpacing: '-0.02em',
                                  }}
                                >
                                  EUR {rate.net}
                                </Typography>
                                <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>per night</Typography>
                              </Box>
                              <Button
                                variant={isSelected ? 'contained' : 'outlined'}
                                size="small"
                                sx={{
                                  textTransform: 'none',
                                  fontWeight: 600,
                                  fontSize: '0.875rem',
                                  px: 2.5,
                                  py: 1,
                                  borderRadius: '8px',
                                  whiteSpace: 'nowrap',
                                  backgroundColor: isSelected ? '#3b82f6' : 'transparent',
                                  borderColor: isSelected ? '#3b82f6' : '#cbd5e1',
                                  color: isSelected ? '#ffffff' : '#3b82f6',
                                  '&:hover': {
                                    backgroundColor: isSelected ? '#2563eb' : 'rgba(59, 130, 246, 0.04)',
                                    borderColor: '#3b82f6',
                                  },
                                }}
                              >
                                {isSelected ? 'Selected' : 'Select'}
                              </Button>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
};

const RoomAvailabilitySkeleton: React.FC = () => (
  <Box sx={{ width: '100%' }}>
    <Skeleton variant="text" width={200} height={40} sx={{ mb: 3 }} />
    {[1, 2, 3].map(i => (
      <Card key={i} sx={{ mb: 2, borderRadius: { xs: 0, md: 3 }, border: '1px solid rgba(0, 0, 0, 0.06)' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Skeleton variant="rectangular" width={280} height={180} sx={{ borderRadius: 2 }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2 }} />
              <Skeleton variant="text" width="40%" height={20} sx={{ mb: 1 }} />
              <Skeleton variant="text" width="50%" height={20} sx={{ mb: 2 }} />
              <Skeleton variant="rectangular" width="100%" height={80} sx={{ borderRadius: 2 }} />
            </Box>
          </Box>
        </CardContent>
      </Card>
    ))}
  </Box>
);

export default RoomAvailability;
