import { useEffect, useState } from 'react';
import { Box, Typography, CircularProgress, Alert, Grid } from '@mui/material';
import { FavoriteHotel, getAllFavorites } from '../../api/favorites';
import { FavoriteHotelCard } from './FavoriteHotelCard';
import { useFavorites } from '../../context/FavoritesContext';

export function FavoritesList() {
  const [favorites, setFavorites] = useState<FavoriteHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { refreshFavorites } = useFavorites();

  const loadFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllFavorites();
      setFavorites(data.favorites);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleRemoveFavorite = async (hotelHid: number) => {
    // Optimistically remove from list
    setFavorites(prev => prev.filter(fav => fav.hotelHid !== hotelHid));
    // Refresh the favorites context to update favorite state everywhere
    await refreshFavorites();
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  if (favorites.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
          px: 2,
        }}
      >
        <Typography variant="h5" sx={{ mb: 2, color: '#64748b', fontWeight: 500 }}>
          No favorites yet
        </Typography>
        <Typography variant="body1" sx={{ color: '#94a3b8' }}>
          Start adding hotels to your favorites to see them here
        </Typography>
      </Box>
    );
  }

  return (
    <Box mt={2}>
      {/* <Typography
        variant="h4"
        sx={{
          mb: 4,
          fontWeight: 700,
          color: '#0f172a',
        }}
      >
        My Favorite Hotels ({favorites.length})
      </Typography> */}

      <Grid container spacing={3}>
        {favorites.map(favorite => (
          <Grid key={favorite.favoriteId} size={{ xs: 12, md: 4 }}>
            <FavoriteHotelCard favorite={favorite} onRemove={() => handleRemoveFavorite(favorite.hotelHid)} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
