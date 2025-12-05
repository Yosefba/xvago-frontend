'use client';

import { memo } from 'react';
import { CardContent, Box, Typography, Paper, Button } from '@mui/material';
import { Wifi, Car, Utensils, Accessibility } from 'lucide-react';
import { HotelDto } from '@/lib/api/hotels';
import HotelImageGallery from './HotelImageGallery';
import { useFavorites } from '@/contexts/FavoritesContext';

interface HotelCardProps {
  hotel: HotelDto;
  onClick: (hid: number) => void;
}

export const HotelCard = memo(
  function HotelCard({ hotel, onClick }: HotelCardProps) {
    const { isFavorite, toggleFavorite } = useFavorites();

    const handleToggleFavorite = async () => {
      await toggleFavorite(hotel.hid);
    };

    const getAmenityIcon = (amenity: string) => {
      switch (amenity) {
        case 'wifi':
          return <Wifi size={16} />;
        case 'parking':
          return <Car size={16} />;
        case 'restaurant':
          return <Utensils size={16} />;
        case 'accessible':
          return <Accessibility size={16} />;
        default:
          return null;
      }
    };

    return (
      <Paper
        variant="outlined"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          mb: 2,
          borderRadius: 6,
          mx: 1,
          borderColor: t => t.palette.divider,
          height: { xs: 'auto', md: 320 },
          background: 'linear-gradient(to bottom, #ffffff 0%, #fafafa 100%)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <HotelImageGallery hotel={hotel} isFavorite={isFavorite(hotel.hid)} onToggleFavorite={handleToggleFavorite} />

        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <CardContent sx={{ flex: 1, pb: 1, p: { xs: 2, md: 2 } }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'flex-start' },
                mb: 1,
                gap: { xs: 2, sm: 0 },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  {[...Array(hotel.starRating)].map((_, i) => (
                    <Typography
                      key={i}
                      sx={{ color: '#FF8C00', fontSize: { xs: 16, sm: 18 }, textShadow: '0 1px 2px rgba(59, 130, 246, 0.3)' }}
                    >
                      ★
                    </Typography>
                  ))}
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a', mb: 0.5, letterSpacing: '-0.01em' }}>
                  {hotel.name}
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748b', mb: 0.5, fontSize: '0.875rem' }}>
                  {hotel.address}
                </Typography>
                {hotel.distanceToCenter && (
                  <Typography variant="body2" sx={{ color: '#94a3b8', fontSize: '0.875rem' }}>
                    {hotel.distanceToCenter < 1000
                      ? `${hotel.distanceToCenter}m from city center`
                      : `${(hotel.distanceToCenter / 1000).toFixed(1)}km from city center`}
                  </Typography>
                )}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'row', sm: 'column' },
                  alignItems: { xs: 'center', sm: 'flex-end' },
                  justifyContent: { xs: 'space-between', sm: 'flex-start' },
                  width: { xs: '100%', sm: 'auto' },
                  ml: { xs: 0, sm: 2 },
                  gap: { xs: 1, sm: 0.5 },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <Box sx={{ display: 'flex', gap: 0.25 }}>{/* Review scores placeholder - can be added later if needed */}</Box>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#64748b', fontSize: '0.875rem' }}>
                  {/* Review count placeholder */}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 2, display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              {hotel.features.map((feature, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    color: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.08)',
                    padding: '6px 10px',
                    borderRadius: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(59, 130, 246, 0.12)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  {getAmenityIcon(feature)}
                </Box>
              ))}
            </Box>
          </CardContent>

          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, borderTop: '1px solid rgba(226, 232, 240, 0.6)' }}>
            <Box
              sx={{
                flex: 1,
                p: 2,
                borderRight: { xs: 'none', lg: '1px solid rgba(226, 232, 240, 0.6)' },
                borderBottom: { xs: '1px solid rgba(226, 232, 240, 0.6)', lg: 'none' },
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, mb: 0.5, color: '#0f172a', fontSize: '0.9rem', textTransform: 'capitalize' }}
              >
                {hotel.showRoomName}
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem', mb: 0.5, textTransform: 'capitalize' }}>
                {hotel.showBeddingType}
              </Typography>
              {hotel.showMeal && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: t => t.palette.deal?.dark || '#16a34a', mb: 0.5 }}>
                  <Utensils size={14} />
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'inherit' }}>
                    {hotel.showMeal}
                  </Typography>
                </Box>
              )}
              {hotel.freeCancellation && (
                <Typography
                  variant="body2"
                  sx={{ color: t => t.palette.deal?.dark || '#16a34a', fontSize: '0.875rem', mb: 0.5, fontWeight: 500 }}
                >
                  ✓ Free Cancellation
                </Typography>
              )}
            </Box>

            <Box
              sx={{
                width: { xs: '100%', lg: 200 },
                p: 2,
                display: 'flex',
                flexDirection: { xs: 'row', sm: 'column' },
                alignItems: { xs: 'center', sm: 'flex-end' },
                justifyContent: 'space-between',
                gap: { xs: 2, sm: 0 },
              }}
            >
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  {hotel.showCurrency} {hotel.showPrice}
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.75rem', textAlign: 'right', fontWeight: 500 }}>
                  {/* Price details placeholder */}
                </Typography>
              </Box>
              <Button
                component="button"
                onClick={onClick.bind(null, hotel.hid)}
                variant="contained"
                sx={{
                  borderRadius: 4,
                  padding: { xs: '12px 20px', sm: '10px 24px' },
                  fontWeight: 600,
                  fontSize: { xs: '0.875rem', sm: '0.9rem' },
                  cursor: 'pointer',
                  width: { xs: 'auto', sm: '100%' },
                  transition: 'all 0.2s ease',
                }}
              >
                Show all rooms
              </Button>
            </Box>
          </Box>
        </Box>
      </Paper>
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if the hotel ID changes
    return prevProps.hotel.hid === nextProps.hotel.hid;
  },
);
