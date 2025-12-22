'use client'

import { memo, useState, useEffect, useMemo, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { HotelFilters } from '@/types/searchResultDto'
import { debounce } from 'lodash'

interface PriceRangeFilterProps {
  filters: HotelFilters
  minPrice: number
  maxPrice: number
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

export const PriceRangeFilter = memo(function PriceRangeFilter({
  filters,
  minPrice,
  maxPrice,
  onFilterChange,
}: PriceRangeFilterProps) {
  const t = useTranslations('filters')
  // Local state for smooth slider movement
  const [localRange, setLocalRange] = useState<number[]>([
    Number(filters.minPrice) || minPrice,
    Number(filters.maxPrice) || maxPrice,
  ])

  // Sync local state with filter changes from outside
  // Use a ref to track previous values and only update when they actually change
  const prevFiltersRef = useRef({ minPrice: filters.minPrice, maxPrice: filters.maxPrice })

  useEffect(() => {
    const newMin = Number(filters.minPrice) || minPrice
    const newMax = Number(filters.maxPrice) || maxPrice

    // Only update if values actually changed
    if (
      prevFiltersRef.current.minPrice !== filters.minPrice ||
      prevFiltersRef.current.maxPrice !== filters.maxPrice
    ) {
      prevFiltersRef.current = { minPrice: filters.minPrice, maxPrice: filters.maxPrice }
      // Use startTransition or defer the update
      requestAnimationFrame(() => {
        setLocalRange([newMin, newMax])
      })
    }
  }, [filters.minPrice, filters.maxPrice, minPrice, maxPrice])

  // Debounced filter update
  const debouncedFilterChange = useMemo(
    () =>
      debounce((min: string, max: string) => {
        onFilterChange('minPrice', min)
        onFilterChange('maxPrice', max)
      }, 200),
    [onFilterChange]
  )

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedFilterChange.cancel()
    }
  }, [debouncedFilterChange])

  const handleSliderChange = (newValue: number[]) => {
    setLocalRange(newValue)
    // Debounced update to parent
    debouncedFilterChange(newValue[0].toString(), newValue[1].toString())
  }

  const handleMinInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const numValue = Number(value)
    if (!isNaN(numValue) && numValue >= minPrice && numValue <= localRange[1]) {
      setLocalRange([numValue, localRange[1]])
      debouncedFilterChange(value, localRange[1].toString())
    }
  }

  const handleMaxInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const numValue = Number(value)
    if (!isNaN(numValue) && numValue <= maxPrice && numValue >= localRange[0]) {
      setLocalRange([localRange[0], numValue])
      debouncedFilterChange(localRange[0].toString(), value)
    }
  }

  return (
    <div>
      <h3 className="text-foreground mb-2 text-sm font-semibold">{t('priceRange.title')}</h3>
      <div className="mb-4 px-1">
        <Slider
          value={localRange}
          onValueChange={handleSliderChange}
          min={minPrice}
          max={maxPrice}
          step={1}
          className="w-full"
        />
      </div>
      <div className="flex items-center gap-1">
        <div className="relative flex-1">
          <span className="text-foreground/70 absolute top-1/2 left-3 -translate-y-1/2 text-sm">
            €
          </span>
          <Input
            type="number"
            inputMode="numeric"
            value={localRange[0]}
            onChange={handleMinInputChange}
            min={minPrice}
            max={localRange[1]}
            className="text-foreground/70 pl-7"
          />
        </div>
        <span className="text-foreground/70 text-sm">{t('priceRange.to')}</span>
        <div className="relative flex-1">
          <span className="text-foreground/70 absolute top-1/2 left-3 -translate-y-1/2 text-sm">
            €
          </span>
          <Input
            type="number"
            inputMode="numeric"
            value={localRange[1]}
            onChange={handleMaxInputChange}
            min={localRange[0]}
            max={maxPrice}
            className="text-foreground/70 pl-7"
          />
        </div>
      </div>
    </div>
  )
})
