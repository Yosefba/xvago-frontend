import { Card, CardContent, Box, Typography, IconButton, Tooltip } from '@mui/material';
import { Star, Favorite, LocationOn } from '@mui/icons-material';
import { FavoriteHotel } from '../../api/favorites';
import { useFavorites } from '../../context/FavoritesContext';
import { useNavigate } from 'react-router-dom';

interface FavoriteHotelCardProps {
  favorite: FavoriteHotel;
  onRemove: () => void;
}

export function FavoriteHotelCard({ favorite, onRemove }: FavoriteHotelCardProps) {
  const { toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const { hotel } = favorite;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleFavorite(hotel.hid);
    onRemove();
  };

  const handleCardClick = () => {
    // Navigate to hotel page - adjust path as needed for your routing
    navigate(`/hotels/${hotel.hid}`);
  };

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        borderRadius: 3,
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        border: '1px solid rgba(148, 163, 184, 0.1)',
        background: 'linear-gradient(to bottom, #ffffff 0%, #fafafa 100%)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        '&:hover': {
          boxShadow: '0 12px 40px rgba(59, 130, 246, 0.15)',
          borderColor: 'rgba(59, 130, 246, 0.3)',
          transform: 'translateY(-2px)',
        },
      }}
      onClick={handleCardClick}
    >
      <Box
        sx={{
          position: 'relative',
          width: { xs: '100%', md: 300 },
          height: { xs: 250, md: 'auto' },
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
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)',
              '&:hover': {
                backgroundColor: 'white',
                transform: 'scale(1.1)',
              },
              width: 40,
              height: 40,
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              zIndex: 1,
            }}
          >
            <Favorite sx={{ fontSize: 22, color: '#ef5350' }} />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <CardContent sx={{ flex: 1, p: { xs: 2, md: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
            {[...Array(hotel.starRating)].map((_, i) => (
              <Star
                key={i}
                sx={{
                  fontSize: 18,
                  color: '#3b82f6',
                }}
              />
            ))}
          </Box>

          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: '#0f172a',
              mb: 1,
              letterSpacing: '-0.01em',
            }}
          >
            {hotel.name}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
            <LocationOn sx={{ fontSize: 18, color: '#64748b' }} />
            <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem' }}>
              {hotel.address}
            </Typography>
          </Box>

          {hotel.region && (
            <Typography variant="body2" sx={{ color: '#94a3b8', fontSize: '0.875rem' }}>
              {hotel.region.name}, {hotel.region.countryCode}
            </Typography>
          )}

          <Typography
            variant="caption"
            sx={{
              color: '#94a3b8',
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
