'use client'

import { memo, useState } from 'react'
import { useMessages, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import {
  buildCaseInsensitiveLookup,
  resolveCaseInsensitiveValue,
} from '@/lib/i18n/caseInsensitive'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { HotelFilters, FilterItem } from '@/types/searchResultDto'

interface AmenitiesFilterProps {
  filters: HotelFilters
  availableFeatures: FilterItem[]
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const AmenitiesFilter = memo(function AmenitiesFilter({
  filters,
  availableFeatures,
  onFilterChange,
}: AmenitiesFilterProps) {
  const messages = useMessages() as { filters?: Record<string, unknown> }
  const t = useTranslations('filters')
  const [showAll, setShowAll] = useState(false)
  const filterTranslationKeyMap = buildCaseInsensitiveLookup(Object.keys(messages.filters ?? {}))
  const featureKeyMap = buildCaseInsensitiveLookup(availableFeatures.map(item => item.key))
  const normalizeFeatureKey = (feature: string) =>
    resolveCaseInsensitiveValue(featureKeyMap, feature) ?? feature
  const selectedFeatures = filters.features
    ? Array.from(
        new Set(
          filters.features
            .split(',')
            .filter(f => f)
            .map(normalizeFeatureKey)
        )
      )
    : []
  const selectedFeatureSet = new Set(selectedFeatures)

  const displayLimit = 8
  const displayedFeatures = showAll ? availableFeatures : availableFeatures.slice(0, displayLimit)
  const hasMore = availableFeatures.length > displayLimit

  const handleFeatureChange = (feature: string) => {
    const normalizedFeature = normalizeFeatureKey(feature)
    const isSelected = selectedFeatureSet.has(normalizedFeature)
    let newFeatures: string[]

    if (!isSelected) {
      newFeatures = [...selectedFeatures, normalizedFeature]
    } else {
      newFeatures = selectedFeatures.filter(f => f !== normalizedFeature)
    }

    onFilterChange('features', newFeatures.join(','))
  }

  return (
    <div>
      <h3 className="text-foreground text-md mb-3 font-semibold">{t('amenities')}</h3>

      <div className="flex flex-wrap gap-2">
        {displayedFeatures.map(item => {
          const isSelected = selectedFeatureSet.has(item.key)
          const translationKey = resolveCaseInsensitiveValue(
            filterTranslationKeyMap,
            item.label,
            item.key
          )
          return (
            <button
              key={item.key}
              onClick={() => handleFeatureChange(item.key)}
              className={cn(
                'focus-visible:ring-ring flex h-11 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]',
                isSelected
                  ? 'border-foreground/80 bg-secondary text-foreground border-2 px-[15px]'
                  : 'border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              {translationKey ? t(translationKey) : item.label}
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
              <ChevronUp className="ms-1 h-4 w-4" />
            </>
          ) : (
            <>
              {t('showAll', { count: availableFeatures.length })}
              <ChevronDown className="ms-1 h-4 w-4" />
            </>
          )}
        </Button>
      )}
    </div>
  )
})
