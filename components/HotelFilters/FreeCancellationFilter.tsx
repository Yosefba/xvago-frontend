'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { HotelFilters } from '@/types/searchResultDto'

interface FreeCancellationFilterProps {
  filters: HotelFilters
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const FreeCancellationFilter = memo(function FreeCancellationFilter({
  filters,
  onFilterChange,
}: FreeCancellationFilterProps) {
  const t = useTranslations('filters')
  const isChecked = filters.freeCancellation === 'true'

  const handleChange = () => {
    onFilterChange('freeCancellation', isChecked ? '' : 'true')
  }

  return (
    <div className="mb-4">
      <button
        onClick={handleChange}
        className={cn(
          'focus-visible:ring-ring flex h-11 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]',
          isChecked
            ? 'border-foreground/80 bg-secondary text-foreground border-2 px-[15px]'
            : 'border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground'
        )}
      >
        {t('freeCancellation')}
      </button>
    </div>
  )
})
