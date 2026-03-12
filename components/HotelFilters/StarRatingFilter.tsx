'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Star } from 'lucide-react'
import { HotelFilters } from '@/types/searchResultDto'
import { NotoEmoji } from '../ui/NotoEmoji'

interface StarRatingFilterProps {
  filters: HotelFilters
  availableRatings: number[]
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const StarRatingFilter = memo(function StarRatingFilter({
  filters,
  availableRatings,
  onFilterChange,
}: StarRatingFilterProps) {
  const t = useTranslations('filters')

  // Parse selected ratings from comma-separated string
  const selectedRatings = filters.starRatings
    ? filters.starRatings.split(',').map((r: string) => Number.parseInt(r, 10))
    : []

  const isRatingSelected = (rating: number) => {
    return selectedRatings.includes(rating)
  }

  const handleRatingChange = (rating: number) => {
    const isSelected = selectedRatings.includes(rating)
    let newSelectedRatings: number[]

    if (!isSelected) {
      // Add rating to selection
      newSelectedRatings = [...selectedRatings, rating]
    } else {
      // Remove rating from selection
      newSelectedRatings = selectedRatings.filter((r: number) => r !== rating)
    }

    // Update filter with comma-separated string or empty string
    const value = newSelectedRatings.length > 0 ? newSelectedRatings.join(',') : ''
    onFilterChange('starRatings', value)
  }

  return (
    <div>
      <h3 className="text-foreground text-md mb-3 font-semibold">{t('starRating')}</h3>

      <div className="flex flex-col items-start gap-2">
        {availableRatings
          .sort((a, b) => b - a)
          .map(rating => {
            const isSelected = isRatingSelected(rating)
            return (
              <button
                key={rating}
                onClick={() => handleRatingChange(rating)}
                className={cn(
                  'focus-visible:ring-ring flex h-11 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]',
                  isSelected
                    ? 'border-foreground/80 bg-secondary text-foreground border-2 px-[15px]'
                    : 'border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                )}
                aria-label={t('starRatingWithCount', { count: rating })}
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: rating }).map((_, i) => (
                    <NotoEmoji
                      key={i}
                      emoji="⭐"
                      size={20}
                      className="drop-shadow-[0_0_0.5px_rgba(0,0,0,1)]"
                    />
                  ))}
                </div>
              </button>
            )
          })}
      </div>
    </div>
  )
})
