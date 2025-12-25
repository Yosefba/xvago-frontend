'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { Checkbox } from '@/components/ui/checkbox'
import { Star } from 'lucide-react'
import { HotelFilters } from '@/types/searchResultDto'
import { CheckedState } from '@radix-ui/react-checkbox'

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

  const handleRatingChange = (rating: number, checked: CheckedState) => {
    let newSelectedRatings: number[]

    if (checked) {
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
      <h3 className="text-foreground mb-3 text-sm font-semibold">{t('starRating')}</h3>

      <div className="space-y-2">
        {availableRatings
          .sort((a, b) => b - a)
          .map(rating => (
            <div key={rating} className="flex items-center">
              <Checkbox
                id={`rating-${rating}`}
                checked={isRatingSelected(rating)}
                onCheckedChange={checked => handleRatingChange(rating, checked)}
                className="h-4 w-4"
              />
              <label
                htmlFor={`rating-${rating}`}
                className="text-foreground ml-2 flex cursor-pointer items-center text-sm"
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
                    />
                  ))}
                </div>
              </label>
            </div>
          ))}
      </div>
    </div>
  )
})
