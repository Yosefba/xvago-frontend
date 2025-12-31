'use client'

import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { usePopularDestinations } from '@/hooks/usePopularDestinations'
import { WELCOME_CONFIG } from '@/lib/animations/welcome'
import { DestinationsCarousel } from './DestinationsCarousel'
import { DestinationsCarouselSkeleton } from './DestinationsCarouselSkeleton'

export function WelcomeMessage() {
  const t = useTranslations('chat.welcome')
  const { domesticDestinations, internationalDestinations, country, isLoading } =
    usePopularDestinations()

  return (
    <motion.div
      className="flex flex-1 flex-col justify-center px-4 py-8"
      initial={WELCOME_CONFIG.CONTAINER.initial}
      animate={WELCOME_CONFIG.CONTAINER.animate}
      exit={WELCOME_CONFIG.CONTAINER.exit}
      transition={WELCOME_CONFIG.CONTAINER.transition}
    >
      <div className="mx-auto w-full max-w-2xl space-y-8">
        {/* Welcome header */}
        <motion.div
          className="space-y-2 text-center"
          initial={WELCOME_CONFIG.HEADER.initial}
          animate={WELCOME_CONFIG.HEADER.animate}
          transition={WELCOME_CONFIG.HEADER.transition}
        >
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('title')}
          </h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </motion.div>

        {/* Destinations carousels */}
        <div className="space-y-6">
          {/* Domestic destinations */}
          {isLoading ? (
            <div className="space-y-3">
              <div className="bg-muted/50 h-5 w-32 animate-pulse rounded" />
              <DestinationsCarouselSkeleton />
            </div>
          ) : domesticDestinations.length > 0 ? (
            <DestinationsCarousel
              destinations={domesticDestinations}
              title={t('domesticTitle', { country: country || '' })}
            />
          ) : null}

          {/* International destinations */}
          {isLoading ? (
            <div className="space-y-3">
              <div className="bg-muted/50 h-5 w-48 animate-pulse rounded" />
              <DestinationsCarouselSkeleton />
            </div>
          ) : internationalDestinations.length > 0 ? (
            <DestinationsCarousel
              destinations={internationalDestinations}
              title={t('internationalTitle')}
            />
          ) : null}
        </div>
      </div>
    </motion.div>
  )
}
