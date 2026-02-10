import { redirect } from 'next/navigation'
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

  if (!user) {
    redirect(`/${locale}?auth=1&next=${encodeURIComponent('/my-favorites')}`)
  }

  const queryClient = new QueryClient()
  await queryClient.prefetchQuery(favoritesListQueryOptions(() => getServerAllFavorites(locale)))

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MyFavoritesClientPage />
    </HydrationBoundary>
  )
}
