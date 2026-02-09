'use client'

import React from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { useSearch } from '@/contexts/SearchContext'
import { getDateRangeTextWithYear, getGuestsOnlyText } from './utils/formatters'

interface CompactSearchButtonProps {
  onClick: () => void
}

export function CompactSearchButton({ onClick }: CompactSearchButtonProps) {
  const t = useTranslations('searchWidget')
  const locale = useLocale()
  const { selectedDestination, dateRange, occupancy } = useSearch()

  // Get display name based on destination type
  const displayName = selectedDestination
    ? selectedDestination.type === 'popular_destination'
      ? selectedDestination.destinationLocalized
      : selectedDestination.name
    : null

  return (
    <div
      onClick={onClick}
      className="bg-card mx-1 cursor-pointer rounded-full border py-2 shadow-[0_0_15px_rgba(0,0,0,0.1)] transition-all duration-200 ease-in-out hover:shadow-[0_0_20px_rgba(0,0,0,0.15)] active:scale-[0.98]"
    >
      {/* Main destination line */}
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1">
          <p className="text-foreground overflow-hidden text-[0.825rem] leading-tight font-semibold text-ellipsis whitespace-nowrap">
            {displayName || t('tabs.whereTo')}
          </p>
        </div>
      </div>

      {/* Date and Guests info */}
      <div className="flex items-center justify-center gap-0.75">
        {/* Dates */}
        <span
          className={`text-xs ${dateRange.checkIn ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}
        >
          {getDateRangeTextWithYear(dateRange, t('addDates'), locale)}
        </span>
        {/* Separator */}
        <span className="text-muted-foreground/50 text-xs">•</span>
        {/* Guests */}
        <span className="text-muted-foreground text-xs">
          {getGuestsOnlyText(occupancy, {
            guest: (count: number) => t('guest', { count }),
          })}
        </span>
      </div>
    </div>
  )
}
