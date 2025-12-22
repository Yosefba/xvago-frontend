'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FavoriteHotel, getAllFavorites } from '../../lib/api/favorites'
import { FavoriteHotelCard } from './FavoriteHotelCard'
import { useFavorites } from '../../contexts/FavoritesContext'

export function FavoritesList() {
  const t = useTranslations('favorites')
  const [favorites, setFavorites] = useState<FavoriteHotel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { refreshFavorites } = useFavorites()

  const loadFavorites = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAllFavorites()
      setFavorites(data.favorites)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      setError(error?.response?.data?.message || t('loadFailed'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFavorites()
  }, [])

  const handleRemoveFavorite = async (hotelHid: number) => {
    // Optimistically remove from list
    setFavorites(prev => prev.filter(fav => fav.hotelHid !== hotelHid))
    // Refresh the favorites context to update favorite state everywhere
    await refreshFavorites()
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mt-2">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (favorites.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="max-w-md px-4 text-center">
          <h2 className="text-muted-foreground mb-2 text-2xl font-medium">{t('emptyTitle')}</h2>
          <p className="text-muted-foreground/70">{t('emptyDescription')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-4 sm:mt-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {favorites.map(favorite => (
          <FavoriteHotelCard
            key={favorite.favoriteId}
            favorite={favorite}
            onRemove={() => handleRemoveFavorite(favorite.hotelHid)}
          />
        ))}
      </div>
    </div>
  )
}
