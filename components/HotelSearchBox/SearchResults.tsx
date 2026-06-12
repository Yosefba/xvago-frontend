'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { AlertCircle, History, Loader2, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SearchOption } from './types'
import { SearchResultItem } from './SearchResultItem'

interface SearchResultsProps {
  inputValue: string
  options: SearchOption[]
  recentSearches: SearchOption[]
  loading?: boolean
  error?: string | null
  onOptionClick: (option: SearchOption) => void
  onClearRecentSearches?: () => void
  showSectionHeaders?: boolean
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
}) => {
  const t = useTranslations('search.results')
  const displayOptions = inputValue ? options : recentSearches

  // Empty state - no input and no recent searches
  if (!inputValue && recentSearches.length === 0) {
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

  if (displayOptions.length === 0 && loading) {
    return (
      <div className="text-muted-foreground flex items-center justify-center py-7">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        <span className="sr-only">Loading destination suggestions</span>
      </div>
    )
  }

  if (displayOptions.length === 0 && !loading && error) {
    return (
      <div className="text-muted-foreground py-6 text-center">
        <AlertCircle className="mx-auto mb-2 text-5xl opacity-30" size={48} />
        <p className="text-sm font-medium">{error}</p>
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
        <div className="mt-1 mb-2 flex items-center justify-between px-2">
          <span className="text-muted-foreground text-sm font-medium">{t('recentSearches')}</span>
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

      {displayOptions.map(option => (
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
