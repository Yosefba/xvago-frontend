import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { getServerCurrentUser } from '@/lib/api/server-auth'
import { getServerUserBookings } from '@/lib/api/server-main'
import {
  bookingsListQueryOptions,
  createBookingsQueryParams,
} from '@/lib/query/main-queries'
import { MyBookingsClientPage } from './MyBookingsClientPage'

interface MyBookingsPageProps {
  params: Promise<{ locale: string }>
}

export default async function MyBookingsPage({ params }: MyBookingsPageProps) {
  const { locale } = await params
  const user = await getServerCurrentUser(locale)

  const queryClient = new QueryClient()
  const queryParams = createBookingsQueryParams()
  if (user) {
    try {
      await queryClient.prefetchQuery(
        bookingsListQueryOptions(queryParams, () => getServerUserBookings(locale, queryParams))
      )
    } catch {
      // Auth/session might only be available client-side; render without server-prefetched data.
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MyBookingsClientPage />
    </HydrationBoundary>
  )
}
