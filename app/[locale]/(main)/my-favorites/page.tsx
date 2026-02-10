import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { getServerCurrentUser } from '@/lib/api/server-auth'
import { getServerAllFavorites } from '@/lib/api/server-main'
import {
  favoritesListQueryOptions,
} from '@/lib/query/main-queries'
import { MyFavoritesClientPage } from './MyFavoritesClientPage'

interface MyFavoritesPageProps {
  params: Promise<{ locale: string }>
}

export default async function MyFavoritesPage({ params }: MyFavoritesPageProps) {
  const { locale } = await params
  const user = await getServerCurrentUser(locale)

  const queryClient = new QueryClient()
  if (user) {
    try {
      await queryClient.prefetchQuery(favoritesListQueryOptions(() => getServerAllFavorites(locale)))
    } catch {
      // Auth/session might only be available client-side; render without server-prefetched data.
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MyFavoritesClientPage />
    </HydrationBoundary>
  )
}
