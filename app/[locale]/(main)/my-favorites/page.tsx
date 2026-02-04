'use client'

import dynamic from 'next/dynamic'
import { useRequireAuth } from '@/hooks/useRequireAuth'

const FavoritesList = dynamic(
  () => import('../../../../components/Favorites/FavoritesList').then(mod => mod.FavoritesList),
  {
    ssr: false,
  }
)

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
