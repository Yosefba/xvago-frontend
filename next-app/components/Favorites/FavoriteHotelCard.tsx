'use client';

import { Card, CardContent, Box, Typography, IconButton, Tooltip } from '@mui/material';
import { Star, Favorite, LocationOn } from '@mui/icons-material';
import { FavoriteHotel } from '../../lib/api/favorites';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useRouter } from 'next/navigation';

interface FavoriteHotelCardProps {
  favorite: FavoriteHotel;
  onRemove: () => void;
}

export function FavoriteHotelCard({ favorite, onRemove }: FavoriteHotelCardProps) {
  const { toggleFavorite } = useFavorites();
  const router = useRouter();
  const { hotel } = favorite;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleFavorite(hotel.hid);
    onRemove();
  };

  const handleCardClick = () => {
    // Navigate to hotel page - adjust path as needed for your routing
    router.push(`/hotels/${hotel.hid}`);
  };

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',

        minHeight: 440,
      }}
      onClick={handleCardClick}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: 250,
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        <img
          src={hotel.mainImage?.replace('{size}', 'x500') || hotel.images[0]?.replace('{size}', 'x500')}
          alt={hotel.name}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />

        <Tooltip title="Remove from favorites" arrow>
          <IconButton
            onClick={handleToggleFavorite}
            sx={{
              position: 'absolute',
              top: 12,
              left: 12,
              bgcolor: 'background.paper',
              backdropFilter: 'blur(8px)',
              '&:hover': {
                bgcolor: 'background.paper',
                transform: 'scale(1.1)',
              },
              width: 40,
              height: 40,
              transition: 'all 0.2s ease',
              zIndex: 1,
            }}
          >
            <Favorite sx={{ fontSize: 22, color: 'error.main' }} />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <CardContent sx={{ flex: 1, p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
            {[...Array(hotel.starRating)].map((_, i) => (
              <Star
                key={i}
                sx={{
                  fontSize: 18,
                  color: '#FF8C00',
                }}
              />
            ))}
          </Box>

          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              mb: 1,
            }}
          >
            {hotel.name}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
            <LocationOn sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {hotel.address}
            </Typography>
          </Box>

          {hotel.region && (
            <Typography variant="body2" color="text.secondary">
              {hotel.region.name}, {hotel.region.countryCode}
            </Typography>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              mt: 2,
              display: 'block',
            }}
          >
            Added {new Date(favorite.favoritedAt).toLocaleDateString()}
          </Typography>
        </CardContent>
      </Box>
    </Card>
  );
}
