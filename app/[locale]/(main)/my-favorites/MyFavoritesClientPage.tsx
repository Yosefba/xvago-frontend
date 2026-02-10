'use client'

import { FavoritesList } from '@/components/Favorites/FavoritesList'

export function MyFavoritesClientPage() {
  return (
    <div className="text-foreground mx-auto max-w-6xl flex-1 px-2 pb-8">
      <FavoritesList />
    </div>
  )
}
