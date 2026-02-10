'use client'

import { useTranslations } from 'next-intl'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FavoritesResponse, getAllFavorites } from '../../lib/api/favorites'
import {
  favoritesQueryKey,
  favoritesListQueryOptions,
} from '@/lib/query/main-queries'
import { FavoriteHotelCard } from './FavoriteHotelCard'
import { useFavorites } from '../../contexts/FavoritesContext'

export function FavoritesList() {
  const t = useTranslations('favorites')
  const queryClient = useQueryClient()
  const { refreshFavorites } = useFavorites()
  const baseQueryOptions = favoritesListQueryOptions(getAllFavorites)
  const { data, isLoading, error } = useQuery({
    ...baseQueryOptions,
    retry: 1,
  })
  const favorites = data?.favorites ?? []

  const handleRemoveFavorite = async (hotelHid: number) => {
    queryClient.setQueryData<FavoritesResponse>(favoritesQueryKey(), prev => {
      if (!prev) {
        return prev
      }

      return {
        ...prev,
        count: Math.max(0, prev.count - 1),
        favorites: prev.favorites.filter(fav => fav.hotelHid !== hotelHid),
      }
    })

    // Refresh the favorites context to update favorite state everywhere
    await refreshFavorites()
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    const message = error instanceof Error ? error.message : t('loadFailed')

    return (
      <Alert variant="destructive" className="mt-2">
        <AlertDescription>{message}</AlertDescription>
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
    <div className="my-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {favorites.map(favorite => (
        <FavoriteHotelCard
          key={favorite.favoriteId}
          favorite={favorite}
          onRemove={() => handleRemoveFavorite(favorite.hotelHid)}
        />
      ))}
    </div>
  )
}
