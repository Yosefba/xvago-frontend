'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

import { BookingsList } from '../../../../components/Bookings/BookingsList'
import { useRequireAuth } from '@/hooks/useRequireAuth'

export default function MyBookingsPage() {
  const t = useTranslations('pages.myBookings')
  const { isLoading, isAuthenticated } = useRequireAuth()
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Use setTimeout to avoid setState during render
    const timer = setTimeout(() => setIsLoaded(true), 0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return () => clearTimeout(timer)
  }, [])

  // Show nothing while checking auth or redirecting
  if (isLoading || !isAuthenticated || !isLoaded) {
    return null
  }

  return (
    <div className="text-foreground flex min-h-full flex-1 flex-col text-base leading-relaxed">
      <div className="w-full flex-1">
        <div className="mx-auto my-8 w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="mb-6">
              <h1 className="text-foreground mb-1 text-[1.75rem] leading-tight font-bold md:text-[2rem]">
                {t('title')}
              </h1>
              <p className="text-muted-foreground text-[0.9375rem]">
                {t('subtitle')}
              </p>
            </div>
          </motion.div>

          {/* Main Content */}
          <BookingsList />
        </div>
      </div>
    </div>
  )
}
