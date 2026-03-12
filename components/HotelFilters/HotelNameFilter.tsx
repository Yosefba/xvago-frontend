'use client'

import { memo, useEffect, useRef, useState } from 'react'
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
  const currentFilterValue = filters.hotelName || ''
  const [localValue, setLocalValue] = useState(currentFilterValue)
  const previousFilterValueRef = useRef(currentFilterValue)

  useEffect(() => {
    if (previousFilterValueRef.current === currentFilterValue) {
      return
    }

    previousFilterValueRef.current = currentFilterValue

    const frameId = requestAnimationFrame(() => {
      setLocalValue(currentFilterValue)
    })

    return () => cancelAnimationFrame(frameId)
  }, [currentFilterValue])

  // Debounce filter changes
  useEffect(() => {
    if (localValue === currentFilterValue) {
      return
    }

    const timer = setTimeout(() => {
      onFilterChange('hotelName', localValue)
    }, 500)

    return () => clearTimeout(timer)
  }, [currentFilterValue, localValue, onFilterChange])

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
