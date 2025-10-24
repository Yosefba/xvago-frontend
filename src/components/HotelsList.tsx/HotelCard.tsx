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

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev + 1) % hotel.images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev - 1 + hotel.images.length) % hotel.images.length);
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
    if (score >= 9) return '#0C6';
    if (score >= 8) return '#2A6';
    if (score >= 7) return '#5A6';
    return '#888';
  };

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        mb: 2,
        mx: { xs: 1, sm: 0 },
        borderRadius: 1,
        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        transition: 'box-shadow 0.2s',
        '&:hover': {
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        },
        height: { xs: 'auto', md: 330 },
      }}
    >
      <Box sx={{ position: 'relative', width: { xs: '100%', md: 300 }, height: { xs: 250, md: 'auto' }, flexShrink: 0 }}>
        <img
          src={hotel.images[currentImageIndex]?.replace('{size}', '768x1024')}
          alt={hotel.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />

        <IconButton
          onClick={toggleFavorite}
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            backgroundColor: 'white',
            '&:hover': { backgroundColor: 'white' },
            width: 36,
            height: 36,
          }}
        >
          <Heart size={20} fill={isFavorite ? '#FF6B6B' : 'none'} color={isFavorite ? '#FF6B6B' : '#333'} />
        </IconButton>

        {/* {hotel.max_occupancy && (
          <Chip
            label={`max ${hotel.max_occupancy}`}
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              backgroundColor: 'white',
              fontWeight: 500,
              fontSize: '0.75rem',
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
              backgroundColor: '#D32F2F',
              color: 'white',
              padding: '4px 40px',
              fontSize: '0.7rem',
              fontWeight: 600,
              textAlign: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            }}
          >
            {hotel.special_offer}
          </Box>
        )} */}

        {hotel.images.length > 1 && (
          <>
            <IconButton
              onClick={prevImage}
              sx={{
                position: 'absolute',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'rgba(255,255,255,0.9)',
                '&:hover': { backgroundColor: 'white' },
                width: 32,
                height: 32,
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
                backgroundColor: 'rgba(255,255,255,0.9)',
                '&:hover': { backgroundColor: 'white' },
                width: 32,
                height: 32,
              }}
            >
              <ChevronRight size={20} />
            </IconButton>
            <Typography
              sx={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                backgroundColor: 'rgba(0,0,0,0.7)',
                color: 'white',
                padding: '2px 8px',
                borderRadius: 1,
                fontSize: '0.75rem',
              }}
            >
              {currentImageIndex + 1} / {hotel.images.length}
            </Typography>
          </>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <CardContent sx={{ flex: 1, pb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                {[...Array(hotel.starRating)].map((_, i) => (
                  <Typography key={i} sx={{ color: '#FFA726', fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    ★
                  </Typography>
                ))}
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#0066FF', mb: 0.5, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                {hotel.name}
              </Typography>
              <Typography variant="body2" sx={{ color: '#666', mb: 0.5 }}>
                {hotel.address}
              </Typography>
              {/* <Typography variant="body2" sx={{ color: '#666', fontSize: '0.875rem' }}>
                {hotel.distance_from_center}km from the Prague center
              </Typography>
              {hotel.distance_description && (
                <Typography variant="body2" sx={{ color: '#666', fontSize: '0.875rem' }}>
                  {hotel.distance_description}
                </Typography>
              )} */}
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: { xs: 'flex-start', sm: 'flex-end' },
                ml: { xs: 0, sm: 2 },
                mt: { xs: 1, sm: 0 },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <Box sx={{ display: 'flex', gap: 0.25 }}>
                  {[...Array(5)].map((_, i) => (
                    <Box
                      key={i}
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        // backgroundColor: i < Math.floor(hotel.review_score / 2) ? '#00AA6C' : '#E0E0E0',
                      }}
                    />
                  ))}
                </Box>
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                {/* {hotel.review_count.toLocaleString()} reviews */}
              </Typography>
              <Box
                sx={{
                  // backgroundColor: getReviewColor(hotel.review_score),
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: 1,
                  fontWeight: 700,
                  fontSize: '1.25rem',
                }}
              >
                {/* {hotel.review_score.toFixed(1)} */}
              </Box>
            </Box>
          </Box>

          <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {hotel.amenities.map((amenity, index) => (
              <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#666' }}>
                {getAmenityIcon(amenity)}
              </Box>
            ))}
          </Box>
        </CardContent>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, borderTop: '1px solid #E0E0E0' }}>
          <Box
            sx={{
              flex: 1,
              p: 2,
              borderRight: { xs: 'none', sm: '1px solid #E0E0E0' },
              borderBottom: { xs: '1px solid #E0E0E0', sm: 'none' },
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
              {/* {hotel.room_type} */}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666', fontSize: '0.875rem', mb: 0.5 }}>
              {/* {hotel.bed_type} */}
            </Typography>
            {/* {hotel.meal_plan && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#0C6', mb: 0.5 }}>
                <Utensils size={14} />
                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                  {hotel.meal_plan}
                </Typography>
              </Box>
            )} */}
            {/* {hotel.cancellation_policy && (
              <Typography variant="body2" sx={{ color: '#0C6', fontSize: '0.875rem', mb: 0.5 }}>
                ✓ {hotel.cancellation_policy}
              </Typography>
            )} */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#666' }}>
              <CreditCard size={14} />
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                {/* {hotel.payment_method} */}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              width: { xs: '100%', sm: 200 },
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'center', sm: 'flex-end' },
              justifyContent: 'space-between',
            }}
          >
            <Box>
              {/* {hotel.original_price > hotel.discounted_price && (
                <Typography
                  variant="body2"
                  sx={{
                    textDecoration: 'line-through',
                    color: '#666',
                    mb: 0.5,
                  }}
                >
                  EUR {hotel.original_price.toFixed(0)}
                </Typography>
              )} */}
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                EUR {hotel.showPrice}
              </Typography>
              {/* <Typography variant="body2" sx={{ color: '#666', fontSize: '0.75rem', textAlign: { xs: 'center', sm: 'right' } }}>
                for {hotel.price_for_nights} nights for {hotel.price_for_guests} guests
              </Typography> */}
            </Box>
            <Box
              component="button"
              sx={{
                backgroundColor: '#FFD700',
                color: '#000',
                border: 'none',
                borderRadius: 1,
                padding: '10px 24px',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                width: '100%',
                transition: 'background-color 0.2s',
                '&:hover': {
                  backgroundColor: '#FFC700',
                },
              }}
              onClick={onClick.bind(null, hotel.hid)}
            >
              Show all rooms
            </Box>
          </Box>
        </Box>
      </Box>
    </Card>
  );
}
