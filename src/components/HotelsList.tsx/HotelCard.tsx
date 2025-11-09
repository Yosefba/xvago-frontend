import { memo } from 'react';
import { Card, CardContent, Box, Typography, IconButton, Chip } from '@mui/material';
import { Heart, ChevronLeft, ChevronRight, Wifi, Car, Utensils, Accessibility, User } from 'lucide-react';
import { HotelDto } from '../../types/searchResultDto';
import HotelImageGallery from './HotelImageGallery';
import { useFavorites } from '../../context/FavoritesContext';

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

    const getReviewColor = (score: number) => {
      if (score >= 9) return '#14b8a6';
      if (score >= 8) return '#06b6d4';
      if (score >= 7) return '#0ea5e9';
      return '#64748b';
    };

    return (
      <Card
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          mb: 2,
          borderRadius: 3,
          mx: 1,
          height: { xs: 'auto', md: 355 },
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          border: '1px solid rgba(148, 163, 184, 0.1)',
          background: 'linear-gradient(to bottom, #ffffff 0%, #fafafa 100%)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 50%, #8b5cf6 100%)',
            opacity: 0,
            transition: 'opacity 0.3s ease',
          },
          '&:hover': {
            boxShadow: '0 12px 40px rgba(59, 130, 246, 0.15)',
            borderColor: 'rgba(59, 130, 246, 0.3)',
            '&::before': {
              opacity: 1,
            },
          },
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
                    <Typography key={i} sx={{ color: '#3b82f6', fontSize: '0.9rem', textShadow: '0 1px 2px rgba(59, 130, 246, 0.3)' }}>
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
                  <Box sx={{ display: 'flex', gap: 0.25 }}>
                    {/* {[...Array(5)].map((_, i) => (
                    <Box
                      key={i}
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: i < Math.floor(hotel.review_score / 2) ? '#3b82f6' : '#e2e8f0',
                        boxShadow: i < Math.floor(hotel.review_score / 2) ? '0 1px 3px rgba(59, 130, 246, 0.3)' : 'none',
                      }}
                    />
                  ))} */}
                  </Box>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#64748b', fontSize: '0.875rem' }}>
                  {/* {hotel.review_count.toLocaleString()} reviews */}
                </Typography>
                {/* <Box
                sx={{
                  background: `linear-gradient(135deg, ${getReviewColor(hotel.review_score)} 0%, ${getReviewColor(
                    hotel.review_score,
                  )}dd 100%)`,
                  color: 'white',
                  padding: '6px 14px',
                  borderRadius: 2,
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  boxShadow: `0 4px 12px ${getReviewColor(hotel.review_score)}40`,
                  letterSpacing: '-0.02em',
                }}
              >
                {hotel.review_score.toFixed(1)}
              </Box> */}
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
              {hotel.meal && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: t => t.palette.deal.dark, mb: 0.5 }}>
                  <Utensils size={14} />
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500, textTransform: 'capitalize', color: 'inherit' }}>
                    {hotel.meal}
                  </Typography>
                </Box>
              )}
              {hotel.freeCancellation && (
                <Typography variant="body2" sx={{ color: t => t.palette.deal.dark, fontSize: '0.875rem', mb: 0.5, fontWeight: 500 }}>
                  ✓ Free Cancellation
                </Typography>
              )}
              {/* {hotel.isPackage && (
              <Chip
                label="Package Deal"
                size="small"
                sx={{
                  backgroundColor: 'rgba(147, 51, 234, 0.1)',
                  color: '#9333ea',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  height: '24px',
                  mb: 0.5,
                }}
              />
            )} */}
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
                {hotel.showPrice > hotel.showPrice && (
                  <Typography
                    variant="body2"
                    sx={{
                      textDecoration: 'line-through',
                      color: '#94a3b8',
                      mb: 0.5,
                      fontWeight: 500,
                    }}
                  >
                    EUR {hotel.showPrice}
                  </Typography>
                )}
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  EUR {hotel.showPrice}
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.75rem', textAlign: 'right', fontWeight: 500 }}>
                  {/* for {hotel.price_for_nights} nights for {hotel.price_for_guests} guests */}
                </Typography>
              </Box>
              <Box
                component="button"
                onClick={onClick.bind(null, hotel.hid)}
                sx={{
                  background: 'transparent',
                  color: '#3b82f6',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: 2,
                  padding: { xs: '12px 20px', sm: '10px 24px' },
                  fontWeight: 600,
                  fontSize: { xs: '0.875rem', sm: '0.9rem' },
                  cursor: 'pointer',
                  width: { xs: 'auto', sm: '100%' },
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    background: '#f8fafc',
                    borderColor: '#3b82f6',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Show all rooms
              </Box>
            </Box>
          </Box>
        </Box>
      </Card>
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if the hotel ID changes
    return prevProps.hotel.hid === nextProps.hotel.hid;
  },
);
