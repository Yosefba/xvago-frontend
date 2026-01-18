'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { History, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SearchOption } from './types'
import { SearchResultItem } from './SearchResultItem'
import { PopularDestinationsCarousel } from '@/components/ChatView/PopularDestinationsCarousel'
import { DestinationsCarouselSkeleton } from '@/components/ChatView/DestinationsCarouselSkeleton'
import type { Destination } from '@/lib/api/destinations'

interface PopularDestinationsData {
  domestic: Destination[]
  international: Destination[]
  isLoading: boolean
}

interface SearchResultsProps {
  inputValue: string
  options: SearchOption[]
  recentSearches: SearchOption[]
  loading?: boolean
  error?: string | null
  onOptionClick: (option: SearchOption) => void
  onClearRecentSearches?: () => void
  showSectionHeaders?: boolean
  /** Popular destinations data for empty state */
  popularDestinations?: PopularDestinationsData
  /** Click handler for popular destination cards */
  onPopularDestinationClick?: (destination: Destination) => void
  /** Country name for domestic destinations title */
  country?: string
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  inputValue,
  options,
  recentSearches,
  loading = false,
  error = null,
  onOptionClick,
  onClearRecentSearches,
  showSectionHeaders = true,
  popularDestinations,
  onPopularDestinationClick,
  country,
}) => {
  const t = useTranslations('search.results')
  const displayOptions = inputValue ? options : recentSearches
  const destinations = displayOptions.filter(opt => opt.type === 'destination')
  const hotels = displayOptions.filter(opt => opt.type === 'hotel')

  // Empty state - no input and no recent searches: show popular destinations
  if (!inputValue && recentSearches.length === 0) {
    // Show loading skeleton while fetching popular destinations
    if (popularDestinations?.isLoading) {
      return (
        <div className="py-2">
          <DestinationsCarouselSkeleton />
        </div>
      )
    }

    // Show popular destinations if available
    const hasDomestic = (popularDestinations?.domestic.length ?? 0) > 0
    const hasInternational = (popularDestinations?.international.length ?? 0) > 0

    if (hasDomestic || hasInternational) {
      return (
        <div className="py-2">
          <PopularDestinationsCarousel
            domesticDestinations={popularDestinations?.domestic ?? []}
            internationalDestinations={popularDestinations?.international ?? []}
            domesticTitle={t('popularIn', { country: country ?? '' })}
            internationalTitle={t('popularInternational')}
            onDestinationClick={onPopularDestinationClick}
          />
        </div>
      )
    }

    // Fallback: no popular destinations available
    return (
      <div className="text-muted-foreground py-6 text-center">
        <History className="mx-auto mb-2 text-5xl opacity-30" size={48} />
        <p className="text-sm font-medium">{t('noRecent')}</p>
        <p className="mt-1 text-xs">{t('startTyping')}</p>
      </div>
    )
  }

  // Minimum character requirement
  if (inputValue.length > 0 && inputValue.length < 2) {
    return (
      <div className="text-muted-foreground py-6 text-center">
        <Search className="mx-auto mb-2 text-5xl opacity-30" size={48} />
        <p className="text-sm font-medium">{t('typeMore')}</p>
      </div>
    )
  }

  // No results found
  if (displayOptions.length === 0 && !loading && !error) {
    return (
      <div className="text-muted-foreground py-6 text-center">
        <Search className="mx-auto mb-2 text-5xl opacity-30" size={48} />
        <p className="text-sm font-medium">{t('noResults')}</p>
        <p className="mt-1 text-xs">{t('tryDifferentKeywords')}</p>
      </div>
    )
  }

  return (
    <>
      {/* Recent Searches Header */}
      {!inputValue && recentSearches.length > 0 && showSectionHeaders && (
        <div className="mt-1 mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <History className="text-muted-foreground" size={18} />
            <span className="text-muted-foreground text-xs font-bold tracking-wider uppercase">
              {t('recentSearches')}
            </span>
          </div>
          {onClearRecentSearches && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hover:text-destructive h-6 w-6"
              onClick={onClearRecentSearches}
              aria-label="Clear recent searches"
            >
              <X size={16} />
            </Button>
          )}
        </div>
      )}

      {/* Hotels Section */}
      {hotels.length > 0 && (
        <div className="mb-3">
          {inputValue && showSectionHeaders && (
            <span className="text-muted-foreground block pb-2 text-xs font-bold tracking-wider uppercase">
              {t('hotels')}
            </span>
          )}
          {hotels.map(hotel => (
            <SearchResultItem
              key={`hotel-${hotel.id}`}
              option={hotel}
              onClick={() => onOptionClick(hotel)}
              isRecent={!inputValue}
            />
          ))}
        </div>
      )}

      {/* Divider between sections */}
      {hotels.length > 0 && destinations.length > 0 && <Separator className="my-2" />}

      {/* Destinations Section */}
      {destinations.length > 0 && (
        <div>
          {inputValue && showSectionHeaders && (
            <span className="text-muted-foreground block pb-2 text-xs font-bold tracking-wider uppercase">
              {t('destinations')}
            </span>
          )}
          {destinations.map(dest => (
            <SearchResultItem
              key={`dest-${dest.id}`}
              option={dest}
              onClick={() => onOptionClick(dest)}
              isRecent={!inputValue}
            />
          ))}
        </div>
      )}
    </>
  )
}
