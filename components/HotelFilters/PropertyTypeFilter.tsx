'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { HotelFilters } from '@/types/searchResultDto'

interface PropertyTypeFilterProps {
  filters: HotelFilters
  availableKinds: { key: string; label: string }[]
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const PropertyTypeFilter = memo(function PropertyTypeFilter({
  filters,
  availableKinds,
  onFilterChange,
}: PropertyTypeFilterProps) {
  const t = useTranslations('filters')
  const selectedKinds = filters.kind ? filters.kind.split(',').filter(k => k) : []

  const handleKindChange = (kind: string) => {
    const isSelected = selectedKinds.includes(kind)
    let newKinds: string[]

    if (!isSelected) {
      newKinds = [...selectedKinds, kind]
    } else {
      newKinds = selectedKinds.filter(k => k !== kind)
    }

    onFilterChange('kind', newKinds.join(','))
  }

  return (
    <div>
      <h3 className="text-foreground text-md mb-3 font-semibold">{t('propertyType')}</h3>

      <div className="flex flex-wrap gap-2">
        {availableKinds.map(item => {
          const isSelected = selectedKinds.includes(item.key)
          return (
            <button
              key={item.key}
              onClick={() => handleKindChange(item.key)}
              className={cn(
                'focus-visible:ring-ring flex h-11 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]',
                isSelected
                  ? 'border-foreground/80 bg-secondary text-foreground border-2 px-[15px]'
                  : 'border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              {t.has(`propertyTypes.${item.key}`) ? t(`propertyTypes.${item.key}`) : item.label}
            </button>
          )
        })}
      </div>
    </div>
  )
})
