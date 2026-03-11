'use client'

import { memo, useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { HotelFilters } from '@/types/searchResultDto'

interface HotelNameFilterProps {
  filters: HotelFilters
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const HotelNameFilter = memo(function HotelNameFilter({
  filters,
  onFilterChange,
}: HotelNameFilterProps) {
  const t = useTranslations('filters')
  const [localValue, setLocalValue] = useState(filters.hotelName || '')

  // Debounce filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      // Normalize values for comparison to avoid infinite loops with undefined vs ''
      const currentFilterValue = filters.hotelName || ''

      if (localValue !== currentFilterValue) {
        onFilterChange('hotelName', localValue)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [localValue, filters.hotelName, onFilterChange])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalValue(event.target.value)
  }

  return (
    <div>
      <h3 className="text-foreground text-md mb-2 font-semibold">{t('hotelName.title')}</h3>

      <div className="relative">
        <Search className="text-foreground/60 absolute top-1/2 start-3 h-5 w-5 -translate-y-1/2" />
        <Input
          type="text"
          placeholder={t('hotelName.placeholder')}
          value={localValue}
          onChange={handleChange}
          className="rounded-full ps-10"
        />
      </div>
    </div>
  )
})
