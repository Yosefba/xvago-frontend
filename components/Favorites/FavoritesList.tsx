'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FavoriteHotel, getAllFavorites } from '../../lib/api/favorites';
import { FavoriteHotelCard } from './FavoriteHotelCard';
import { useFavorites } from '../../contexts/FavoritesContext';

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
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error?.response?.data?.message || 'Failed to load favorites');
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
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mt-2">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md px-4">
          <h2 className="text-2xl font-medium text-muted-foreground mb-2">No favorites yet</h2>
          <p className="text-muted-foreground/70">Start adding hotels to your favorites to see them here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 sm:mt-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {favorites.map(favorite => (
          <FavoriteHotelCard key={favorite.favoriteId} favorite={favorite} onRemove={() => handleRemoveFavorite(favorite.hotelHid)} />
        ))}
      </div>
    </div>
  );
}
