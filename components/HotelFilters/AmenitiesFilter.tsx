'use client'

import { memo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { HotelFilters } from '@/types/searchResultDto'

interface AmenitiesFilterProps {
  filters: HotelFilters
  availableFeatures: string[]
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const AmenitiesFilter = memo(function AmenitiesFilter({
  filters,
  availableFeatures,
  onFilterChange,
}: AmenitiesFilterProps) {
  const t = useTranslations('filters')
  const [showAll, setShowAll] = useState(false)
  const selectedFeatures = filters.features ? filters.features.split(',').filter(f => f) : []

  const displayLimit = 8
  const displayedFeatures = showAll ? availableFeatures : availableFeatures.slice(0, displayLimit)
  const hasMore = availableFeatures.length > displayLimit

  const handleFeatureChange = (feature: string) => {
    const isSelected = selectedFeatures.includes(feature)
    let newFeatures: string[]

    if (!isSelected) {
      newFeatures = [...selectedFeatures, feature]
    } else {
      newFeatures = selectedFeatures.filter(f => f !== feature)
    }

    onFilterChange('features', newFeatures.join(','))
  }

  const formatFeatureName = (feature: string) => {
    return feature.charAt(0).toUpperCase() + feature.slice(1).replace(/_/g, ' ')
  }

  return (
    <div>
      <h3 className="text-foreground text-md mb-3 font-semibold">{t('amenities')}</h3>

      <div className="flex flex-wrap gap-2">
        {displayedFeatures.map(feature => {
          const isSelected = selectedFeatures.includes(feature)
          return (
            <button
              key={feature}
              onClick={() => handleFeatureChange(feature)}
              className={cn(
                'focus-visible:ring-ring flex h-11 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]',
                isSelected
                  ? 'border-foreground/80 bg-secondary text-foreground border-2 px-[15px]'
                  : 'border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              {formatFeatureName(feature)}
            </button>
          )
        })}
      </div>

      {hasMore && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAll(!showAll)}
          className="mt-2 h-8 px-2"
        >
          {showAll ? (
            <>
              {t('showLess')}
              <ChevronUp className="ml-1 h-4 w-4" />
            </>
          ) : (
            <>
              {t('showAll', { count: availableFeatures.length })}
              <ChevronDown className="ml-1 h-4 w-4" />
            </>
          )}
        </Button>
      )}
    </div>
  )
})
