'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { History, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SearchOption } from './types'
import { SearchResultItem } from './SearchResultItem'
import type { Destination } from '@/lib/api/destinations'

type PopularDestinationOption = Extract<SearchOption, { type: 'popular_destination' }>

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
  onPopularDestinationClick?: (destination: PopularDestinationOption) => void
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
}) => {
  const t = useTranslations('search.results')
  const displayOptions = inputValue ? options : recentSearches
  const orderedOptions = [
    ...displayOptions.filter(opt => opt.type === 'destination'),
    ...displayOptions.filter(opt => opt.type !== 'destination'),
  ]
  const popularDestinationOptions: PopularDestinationOption[] = [
    ...(popularDestinations?.domestic ?? []),
    ...(popularDestinations?.international ?? []),
  ].map(destination => ({
    ...destination,
    type: 'popular_destination' as const,
  }))

  // Empty state - no input and no recent searches: show popular destinations
  if (!inputValue && recentSearches.length === 0) {
    // Show loading skeleton while fetching popular destinations
    if (popularDestinations?.isLoading) {
      return (
        <div className="space-y-4 py-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="bg-muted/50 h-16 animate-pulse rounded-2xl"
              aria-hidden="true"
            />
          ))}
        </div>
      )
    }

    // Show popular destinations if available
    if (popularDestinationOptions.length > 0) {
      return (
        <div className="py-2">
          {popularDestinationOptions.map(option => (
            <SearchResultItem
              key={`${option.type}-${option.id}`}
              option={option}
              onClick={() => onPopularDestinationClick?.(option)}
            />
          ))}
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

      {orderedOptions.map(option => (
        <SearchResultItem
          key={`${option.type}-${option.id}`}
          option={option}
          onClick={() => onOptionClick(option)}
          isRecent={!inputValue}
        />
      ))}
    </>
  )
}
