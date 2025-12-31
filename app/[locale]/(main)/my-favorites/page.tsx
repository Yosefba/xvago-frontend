'use client'

import { FavoritesList } from '../../../../components/Favorites/FavoritesList'
import { useRequireAuth } from '@/hooks/useRequireAuth'

export default function MyFavoritesPage() {
  const { isLoading, isAuthenticated } = useRequireAuth()

  // Show nothing while checking auth or redirecting
  if (isLoading || !isAuthenticated) {
    return null
  }

  return (
    <div className="text-foreground mx-auto max-w-6xl flex-1 px-2 pb-8">
      <FavoritesList />
    </div>
  )
}
