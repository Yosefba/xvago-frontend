'use client'

import { memo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { HotelFilters } from '@/types/searchResultDto'
import { CheckedState } from '@radix-ui/react-checkbox'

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

  const handleFeatureChange = (feature: string, checked: CheckedState) => {
    let newFeatures: string[]

    if (checked) {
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
      <h3 className="text-foreground mb-3 text-sm font-semibold">{t('amenities')}</h3>

      <div className="space-y-2">
        {displayedFeatures.map(feature => (
          <div key={feature} className="flex items-center space-x-2">
            <Checkbox
              id={feature}
              checked={selectedFeatures.includes(feature)}
              onCheckedChange={checked => handleFeatureChange(feature, checked)}
            />
            <Label htmlFor={feature} className="text-foreground cursor-pointer text-sm font-normal">
              {formatFeatureName(feature)}
            </Label>
          </div>
        ))}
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
