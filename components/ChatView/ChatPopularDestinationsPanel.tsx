'use client'

import { useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { useSearch } from '@/contexts/SearchContext'
import { usePopularDestinations } from '@/hooks/usePopularDestinations'
import { DestinationsCarouselSkeleton } from '@/components/ChatView/DestinationsCarouselSkeleton'
import type { Destination } from '@/lib/api/destinations'
import type { SearchOption } from '@/types/search'

const PopularDestinationsCarousel = dynamic(
  () =>
    import('./PopularDestinationsCarousel').then(mod => ({
      default: mod.PopularDestinationsCarousel,
    })),
  {
    loading: () => <DestinationsCarouselSkeleton density="compact" />,
  }
)

interface ChatPopularDestinationsPanelProps {
  countryCode?: string
  onDestinationSelected?: () => void
  openSearchDialogOnSelect?: boolean
}

export function ChatPopularDestinationsPanel({
  countryCode,
  onDestinationSelected,
  openSearchDialogOnSelect = false,
}: ChatPopularDestinationsPanelProps) {
  const t = useTranslations('chat.welcome')
  const { domesticDestinations, internationalDestinations, country, isLoading } =
    usePopularDestinations(null, countryCode)
  const { setSelectedDestination, setSearchWidgetTab, setSearchDialogOpen } = useSearch()

  const handleDestinationClick = useCallback(
    (destination: Destination) => {
      const option: SearchOption = {
        type: 'popular_destination',
        ...destination,
      }

      setSelectedDestination(option)
      setSearchWidgetTab(1)
      if (openSearchDialogOnSelect) {
        setSearchDialogOpen(true)
      }
      onDestinationSelected?.()
    },
    [
      onDestinationSelected,
      openSearchDialogOnSelect,
      setSearchDialogOpen,
      setSearchWidgetTab,
      setSelectedDestination,
    ]
  )

  return (
    <div className="flex min-h-full flex-col justify-center px-4 py-6 md:justify-start lg:px-6">
      {isLoading ? (
        <div className="space-y-6">
          <DestinationsCarouselSkeleton density="compact" />
          <DestinationsCarouselSkeleton density="compact" />
        </div>
      ) : (
        <div className="space-y-6">
          <PopularDestinationsCarousel
            destinations={domesticDestinations}
            title={t('domesticTitle', { country: country || '' })}
            onDestinationClick={handleDestinationClick}
            density="compact"
          />
          <PopularDestinationsCarousel
            destinations={internationalDestinations}
            title={t('internationalTitle')}
            onDestinationClick={handleDestinationClick}
            density="compact"
          />
        </div>
      )}
    </div>
  )
}
