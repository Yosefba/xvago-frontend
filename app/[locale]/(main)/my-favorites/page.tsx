'use client'

import { FavoritesList } from '../../../../components/Favorites/FavoritesList'

export default function MyFavoritesPage() {
  return (
    <div className="text-foreground mx-auto max-w-6xl flex-1 px-2 pb-8">
      <FavoritesList />
    </div>
  )
}
