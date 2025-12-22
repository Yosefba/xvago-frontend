'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { HotelFilters } from '@/types/searchResultDto'
import { CheckedState } from '@radix-ui/react-checkbox'

interface PropertyTypeFilterProps {
  filters: HotelFilters
  availableKinds: string[]
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const PropertyTypeFilter = memo(function PropertyTypeFilter({
  filters,
  availableKinds,
  onFilterChange,
}: PropertyTypeFilterProps) {
  const t = useTranslations('filters')
  const selectedKinds = filters.kind ? filters.kind.split(',').filter(k => k) : []

  const handleKindChange = (kind: string, checked: CheckedState) => {
    let newKinds: string[]

    if (checked) {
      newKinds = [...selectedKinds, kind]
    } else {
      newKinds = selectedKinds.filter(k => k !== kind)
    }

    onFilterChange('kind', newKinds.join(','))
  }

  const formatKindName = (kind: string) => {
    return kind.charAt(0).toUpperCase() + kind.slice(1).replace(/_/g, ' ')
  }

  return (
    <div>
      <h3 className="text-foreground mb-3 text-sm font-semibold">{t('propertyType')}</h3>

      <div className="space-y-2">
        {availableKinds.map(kind => (
          <div key={kind} className="flex items-center space-x-2">
            <Checkbox
              id={`kind-${kind}`}
              checked={selectedKinds.includes(kind)}
              onCheckedChange={checked => handleKindChange(kind, checked)}
            />
            <Label
              htmlFor={`kind-${kind}`}
              className="text-foreground cursor-pointer text-sm font-normal"
            >
              {formatKindName(kind)}
            </Label>
          </div>
        ))}
      </div>
    </div>
  )
})
