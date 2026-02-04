'use client'

import { Suspense } from 'react'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'

import { useRequireAuth } from '@/hooks/useRequireAuth'

// Dynamic import with SSR disabled to reduce edge function size
const BookingsList = dynamic(
  () => import('@/components/Bookings/BookingsList').then(mod => mod.BookingsList),
  {
    ssr: false,
    loading: () => <BookingsListSkeleton />,
  }
)

/**
 * Skeleton shown while BookingsList suspends (useSearchParams needs Suspense in Next.js 13+)
 */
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

export default function MyBookingsPage() {
  const t = useTranslations('pages.myBookings')
  const { isLoading, isAuthenticated } = useRequireAuth()

  if (isLoading || !isAuthenticated) {
    return null
  }

  return (
    <div className="bg-background selection:bg-primary/10 selection:text-primary flex min-h-full flex-1 flex-col">
      {/* Decorative Background Elements */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-primary/5 absolute top-0 left-1/4 h-96 w-96 rounded-full opacity-50 blur-3xl" />
        <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-blue-500/5 opacity-50 blur-3xl" />
      </div>

      <div className="w-full flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
            className="mb-6 flex flex-col items-center text-center md:items-start md:text-left"
          >
            <h1 className="text-foreground text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-5xl">
              {t('title')}
            </h1>
            <p className="text-muted-foreground mt-4 max-w-2xl text-lg">{t('subtitle')}</p>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.4, 0.25, 1] }}
          >
            <Suspense fallback={<BookingsListSkeleton />}>
              <BookingsList />
            </Suspense>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
