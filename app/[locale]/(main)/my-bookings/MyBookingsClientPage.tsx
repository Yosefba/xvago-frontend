import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import { BookingsList } from '@/components/Bookings/BookingsList'
import { RequireAuth } from '@/components/Auth/RequireAuth'

function BookingsListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="bg-muted/50 h-12 w-full animate-pulse rounded-xl sm:w-1/3" />
        <div className="bg-muted/50 h-12 w-full animate-pulse rounded-xl sm:w-2/3" />
      </div>
      <div className="flex flex-col gap-6">
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className="bg-muted/30 border-border/40 h-[220px] w-full animate-pulse rounded-3xl border"
          />
        ))}
      </div>
    </div>
  )
}

export async function MyBookingsClientPage() {
  const t = await getTranslations('pages.myBookings')

  return (
    <div className="bg-background selection:bg-primary/10 selection:text-primary flex min-h-full flex-1 flex-col">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-primary/5 absolute top-0 left-1/4 h-96 w-96 rounded-full opacity-50 blur-3xl" />
        <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-blue-500/5 opacity-50 blur-3xl" />
      </div>

      <div className="w-full flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col items-center text-center md:items-start md:text-left">
            <h1 className="text-foreground text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-5xl">
              {t('title')}
            </h1>
            <p className="text-muted-foreground mt-4 max-w-2xl text-lg">{t('subtitle')}</p>
          </div>

          <div>
            <RequireAuth nextPath="/my-bookings" fallback={<BookingsListSkeleton />}>
              <Suspense fallback={<BookingsListSkeleton />}>
                <BookingsList />
              </Suspense>
            </RequireAuth>
          </div>
        </div>
      </div>
    </div>
  )
}
