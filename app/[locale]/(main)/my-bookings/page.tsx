'use client'

import { Suspense } from 'react'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'

import { BookingsList } from '@/components/Bookings/BookingsList'
import { useRequireAuth } from '@/hooks/useRequireAuth'

/**
 * Skeleton shown while BookingsList suspends (useSearchParams needs Suspense in Next.js 13+)
 */
function BookingsListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="h-12 w-full sm:w-1/3 bg-muted/50 animate-pulse rounded-xl" />
        <div className="h-12 w-full sm:w-2/3 bg-muted/50 animate-pulse rounded-xl" />
      </div>
      <div className="flex flex-col gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-muted/30 h-[220px] w-full animate-pulse rounded-3xl border border-border/40" />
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
    <div className="flex min-h-full flex-1 flex-col bg-background selection:bg-primary/10 selection:text-primary">
       
        {/* Decorative Background Elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl opacity-50" />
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

            
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-5xl">
              {t('title')}
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              {t('subtitle')}
            </p>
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
