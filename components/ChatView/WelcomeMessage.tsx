'use client'

import { useCallback } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { usePopularDestinations } from '@/hooks/usePopularDestinations'
import { useSearch } from '@/contexts/SearchContext'
import { useIsMobile } from '@/hooks/use-mobile'
import { WELCOME_CONFIG } from '@/lib/animations/welcome'
import { DestinationsCarouselSkeleton } from './DestinationsCarouselSkeleton'
import type { PopularDestinationsResponse, Destination } from '@/lib/api/destinations'
import type { SearchOption } from '@/types/search'

const PopularDestinationsCarousel = dynamic(
  () =>
    import('./PopularDestinationsCarousel').then(mod => ({
      default: mod.PopularDestinationsCarousel,
    })),
  {
    loading: () => <DestinationsCarouselSkeleton />,
  }
)

interface WelcomeMessageProps {
  initialPopularDestinations?: PopularDestinationsResponse | null
}

export function WelcomeMessage({ initialPopularDestinations }: WelcomeMessageProps) {
  const t = useTranslations('chat.welcome')
  const isMobile = useIsMobile()
  const { domesticDestinations, internationalDestinations, country, isLoading } =
    usePopularDestinations(initialPopularDestinations)
  const { setSelectedDestination, setSearchWidgetTab, setSearchDialogOpen } = useSearch()

  // Handle popular destination click - select destination and open date picker
  const handleDestinationClick = useCallback(
    (destination: Destination) => {
      const option: SearchOption = {
        type: 'popular_destination',
        ...destination,
      }
      setSelectedDestination(option)
      // Open date picker (tab 1 = dates)
      setSearchWidgetTab(1)
      // On mobile, also open the full screen dialog
      if (isMobile) {
        setSearchDialogOpen(true)
      }
    },
    [setSelectedDestination, setSearchWidgetTab, setSearchDialogOpen, isMobile]
  )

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
            <DestinationsCarouselSkeleton />
          ) : (
            <PopularDestinationsCarousel
              domesticDestinations={domesticDestinations}
              internationalDestinations={internationalDestinations}
              domesticTitle={t('domesticTitle', { country: country || '' })}
              internationalTitle={t('internationalTitle')}
              onDestinationClick={handleDestinationClick}
            />
          )}
        </div>
      </div>
    </motion.div>
  )
}
