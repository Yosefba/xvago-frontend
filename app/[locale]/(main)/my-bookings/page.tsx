import { redirect } from 'next/navigation'
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { getServerCurrentUser } from '@/lib/api/server-auth'
import { getServerUserBookings } from '@/lib/api/server-main'
import { MyBookingsClientPage } from './MyBookingsClientPage'

interface MyBookingsPageProps {
  params: Promise<{ locale: string }>
}

export default async function MyBookingsPage({ params }: MyBookingsPageProps) {
  const { locale } = await params
  const user = await getServerCurrentUser(locale)

  if (!user) {
    redirect(`/${locale}?auth=1&next=${encodeURIComponent('/my-bookings')}`)
  }

  const queryClient = new QueryClient()
  await queryClient.prefetchQuery({
    queryKey: ['bookings', 'all', 1, ''],
    queryFn: () => getServerUserBookings(locale),
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MyBookingsClientPage />
    </HydrationBoundary>
  )
}
