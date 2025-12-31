'use client'

import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { usePopularDestinations } from '@/hooks/usePopularDestinations'
import { WELCOME_CONFIG } from '@/lib/animations/welcome'
import { DestinationsCarouselSkeleton } from './DestinationsCarouselSkeleton'
import { PopularDestinationsCarousel } from './PopularDestinationsCarousel'

export function WelcomeMessage() {
  const t = useTranslations('chat.welcome')
  const { domesticDestinations, internationalDestinations, country, isLoading } =
    usePopularDestinations()

  return (
    <motion.div
      className="flex flex-1 flex-col overflow-hidden px-4 pt-6 sm:pt-8"
      initial={WELCOME_CONFIG.CONTAINER.initial}
      animate={WELCOME_CONFIG.CONTAINER.animate}
      exit={WELCOME_CONFIG.CONTAINER.exit}
      transition={WELCOME_CONFIG.CONTAINER.transition}
    >
      {/* Carousel section - centered */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center">
        <div className="w-full">
          {isLoading ? (
            <div className="space-y-3">
              <div className="bg-muted/50 h-4 w-40 animate-pulse rounded" />
              <DestinationsCarouselSkeleton />
            </div>
          ) : (
            <PopularDestinationsCarousel
              domesticDestinations={domesticDestinations}
              internationalDestinations={internationalDestinations}
              domesticTitle={t('domesticTitle', { country: country || '' })}
              internationalTitle={t('internationalTitle')}
            />
          )}
        </div>
      </div>
    </motion.div>
  )
}
