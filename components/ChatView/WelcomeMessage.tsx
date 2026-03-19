'use client'

import { useCallback } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { usePopularDestinations } from '@/hooks/usePopularDestinations'
import { useSearch } from '@/contexts/SearchContext'
import { useIsMobile } from '@/hooks/use-mobile'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight'
import { WELCOME_CONFIG } from '@/lib/animations/welcome'
import { DestinationsCarouselSkeleton } from './DestinationsCarouselSkeleton'
import type { PopularDestinationsResponse, Destination } from '@/lib/api/destinations'
import type { SearchOption } from '@/types/search'
import type { CarouselDensity } from './PopularDestinationsCarousel'
import { cn } from '@/lib/utils'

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
  const { isKeyboardOpen } = useKeyboardHeight()
  const isCompactDesktop = useMediaQuery('(min-width: 768px) and (max-height: 860px)')
  const { domesticDestinations, internationalDestinations, country, isLoading } =
    usePopularDestinations(initialPopularDestinations)
  const { setSelectedDestination, setSearchWidgetTab, setSearchDialogOpen } = useSearch()
  const carouselDensity: CarouselDensity = isCompactDesktop && !isMobile ? 'compact' : 'regular'
  const hideMobileHero = isMobile && isKeyboardOpen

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
      className={cn(
        'flex min-h-0 flex-1 flex-col overflow-hidden px-0 pt-4 sm:pt-8',
        hideMobileHero && 'hidden md:block'
      )}
      initial={WELCOME_CONFIG.CONTAINER.initial}
      animate={WELCOME_CONFIG.CONTAINER.animate}
      exit={WELCOME_CONFIG.CONTAINER.exit}
      transition={WELCOME_CONFIG.CONTAINER.transition}
    >
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
        {isLoading ? (
          <DestinationsCarouselSkeleton density={carouselDensity} />
        ) : (
          <PopularDestinationsCarousel
            domesticDestinations={domesticDestinations}
            internationalDestinations={internationalDestinations}
            domesticTitle={t('domesticTitle', { country: country || '' })}
            internationalTitle={t('internationalTitle')}
            onDestinationClick={handleDestinationClick}
            density={carouselDensity}
          />
        )}

        <div className="flex flex-1 items-center justify-center py-8 text-center md:hidden">
          <h2 className="text-foreground inline-flex flex-col items-center gap-2 px-4 text-2xl leading-8 font-semibold text-balance">
            <Image
              src="/assets/xvago.svg"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0"
            />
            <span>{t('composerLine')}</span>
          </h2>
        </div>
      </div>
    </motion.div>
  )
}
