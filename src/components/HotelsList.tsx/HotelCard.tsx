import { useState } from 'react';
import { Card, CardContent, Box, Typography, IconButton, Chip } from '@mui/material';
import { Heart, ChevronLeft, ChevronRight, Wifi, Car, Utensils, Accessibility, User, CreditCard } from 'lucide-react';
import { HotelDto } from '../../types/searchResultDto';

interface HotelCardProps {
  hotel: HotelDto;
  onClick: (hid: number) => void;
}
export function HotelCard({ hotel, onClick }: HotelCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const imageCount = hotel.images.length;

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev + 1) % imageCount);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev - 1 + imageCount) % imageCount);
  };

  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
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
          transform: 'translateY(-2px)',
          '&::before': {
            opacity: 1,
          },
        },
      }}
    >
      <Box
        sx={{ position: 'relative', width: { xs: '100%', md: 300 }, height: { xs: 250, md: 'auto' }, flexShrink: 0, overflow: 'hidden' }}
      >
        <img
          src={hotel.images[currentImageIndex].replace('{size}', 'x500')}
          alt={hotel.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
        />

        <IconButton
          onClick={toggleFavorite}
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(8px)',
            '&:hover': {
              backgroundColor: 'white',
              transform: 'scale(1.1)',
            },
            width: 36,
            height: 36,
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Heart size={20} fill={isFavorite ? '#FF6B6B' : 'none'} color={isFavorite ? '#FF6B6B' : '#333'} />
        </IconButton>

        {/* {hotel.max_occupancy && (
          <Chip
            icon={<User size={14} />}
            label={`${hotel.max_occupancy}`}
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)',
              fontWeight: 600,
              fontSize: '0.75rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              '& .MuiChip-icon': {
                marginLeft: '8px',
              },
            }}
          />
        )} */}

        {/* {hotel.special_offer && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: 0,
              transform: 'translateY(-50%) rotate(-45deg)',
              transformOrigin: 'left center',
              background: 'linear-gradient(135deg, #ec4899 0%, #ef4444 100%)',
              color: 'white',
              padding: '4px 40px',
              fontSize: '0.7rem',
              fontWeight: 700,
              textAlign: 'center',
              boxShadow: '0 4px 12px rgba(236, 72, 153, 0.4)',
              letterSpacing: '0.5px',
            }}
          >
            {hotel.special_offer}
          </Box>
        )} */}

        {imageCount > 1 && (
          <>
            <IconButton
              onClick={prevImage}
              sx={{
                position: 'absolute',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(8px)',
                '&:hover': {
                  backgroundColor: 'white',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                width: 32,
                height: 32,
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <ChevronLeft size={20} />
            </IconButton>
            <IconButton
              onClick={nextImage}
              sx={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(8px)',
                '&:hover': {
                  backgroundColor: 'white',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                width: 32,
                height: 32,
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <ChevronRight size={20} />
            </IconButton>
            <Typography
              sx={{
                position: 'absolute',
                bottom: 12,
                right: 12,
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
                backdropFilter: 'blur(8px)',
                color: 'white',
                padding: '4px 10px',
                borderRadius: 2,
                fontSize: '0.75rem',
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              }}
            >
              {currentImageIndex + 1} / {imageCount}
            </Typography>
          </>
        )}
      </Box>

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
              {/* <Typography variant="body2" sx={{ color: '#94a3b8', fontSize: '0.875rem' }}>
                {hotel.distance_from_center}km from the Prague center
              </Typography>
              {hotel.distance_description && (
                <Typography variant="body2" sx={{ color: '#94a3b8', fontSize: '0.875rem' }}>
                  {hotel.distance_description}
                </Typography>
              )} */}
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
            {hotel.amenities.map((amenity, index) => (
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
                {getAmenityIcon(amenity)}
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
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, color: '#0f172a', fontSize: '0.9rem' }}>
              {hotel.showRoomName}
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem', mb: 0.5 }}>
              {hotel.showBeddingType}
            </Typography>
            {/* {hotel.meal_plan && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#10b981', mb: 0.5 }}>
                <Utensils size={14} />
                <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
                  {hotel.meal_plan}
                </Typography>
              </Box>
            )} */}
            {/* {hotel.cancellation_policy && (
              <Typography variant="body2" sx={{ color: '#10b981', fontSize: '0.875rem', mb: 0.5, fontWeight: 500 }}>
                ✓ {hotel.cancellation_policy}
              </Typography>
            )} */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#64748b' }}>
              <CreditCard size={14} />
              <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
                {/* {hotel.payment_method} */}
              </Typography>
            </Box>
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
                {/* EUR {hotel.discounted_price.toFixed(0)} */}
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.75rem', textAlign: 'right', fontWeight: 500 }}>
                {/* for {hotel.price_for_nights} nights for {hotel.price_for_guests} guests */}
              </Typography>
            </Box>
            <Box
              component="button"
              onClick={onClick.bind(null, hotel.hid)}
              sx={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: 2,
                padding: { xs: '12px 20px', sm: '10px 24px' },
                fontWeight: 700,
                fontSize: { xs: '0.875rem', sm: '0.9rem' },
                cursor: 'pointer',
                width: { xs: 'auto', sm: '100%' },
                minWidth: { xs: '140px', sm: 'auto' },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                letterSpacing: '0.02em',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 100%)',
                  opacity: 0,
                  transition: 'opacity 0.3s ease',
                },
                '&:hover': {
                  background: 'linear-gradient(135deg, #2563eb 0%, #0891b2 100%)',
                  boxShadow: '0 8px 24px rgba(59, 130, 246, 0.4)',
                  transform: 'translateY(-2px)',
                  '&::before': {
                    opacity: 1,
                  },
                },
                '&:active': {
                  transform: 'translateY(0px)',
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
}
