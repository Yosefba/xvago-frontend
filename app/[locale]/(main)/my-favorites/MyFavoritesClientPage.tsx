import { FavoritesList } from '@/components/Favorites/FavoritesList'
import { RequireAuth } from '@/components/Auth/RequireAuth'

export function MyFavoritesClientPage() {
  return (
    <div className="text-foreground mx-auto max-w-6xl flex-1 px-2 pb-8">
      <RequireAuth nextPath="/my-favorites">
        <FavoritesList />
      </RequireAuth>
    </div>
  )
}
