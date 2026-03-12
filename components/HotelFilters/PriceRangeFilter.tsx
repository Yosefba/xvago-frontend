'use client'

import { memo, useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { HotelFilters } from '@/types/searchResultDto'
import { debounce } from '@/lib/utils'
import { getDirection } from '@/i18n/shared'
import { useSelectedCurrency } from '@/lib/hooks/use-selected-currency'
import { formatCurrencyParts } from '@/lib/currency/display'
import { Badge } from '@/components/ui/badge'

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
  const locale = useLocale()
  const dir = getDirection(locale)
  const selectedCurrency = useSelectedCurrency()
  const currencyToken = useMemo(
    () => formatCurrencyParts(0, selectedCurrency, locale)?.currencyToken ?? selectedCurrency,
    [selectedCurrency, locale]
  )
  // Local state for smooth slider movement
  const [localRange, setLocalRange] = useState<number[]>([
    Number(filters.minPrice) || minPrice,
    Number(filters.maxPrice) || maxPrice,
  ])

  // Sync local state with filter changes from outside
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
      requestAnimationFrame(() => {
        setLocalRange([newMin, newMax])
      })
    }
  }, [filters.minPrice, filters.maxPrice, minPrice, maxPrice])

  // Apply filters - only update values that actually changed
  const applyFilters = useCallback(
    (min: number, max: number) => {
      const isMinDefault = min === minPrice
      const isMaxDefault = max === maxPrice

      // Calculate what the new filter values should be
      const newMinValue = isMinDefault ? '' : min.toString()
      const newMaxValue = isMaxDefault ? '' : max.toString()

      // Get current filter values (empty string if undefined)
      const currentMinValue = filters.minPrice ?? ''
      const currentMaxValue = filters.maxPrice ?? ''

      // Only update if the value actually changed - this avoids race conditions
      // because we only call onFilterChange once (not twice)
      if (newMinValue !== currentMinValue) {
        onFilterChange('minPrice', newMinValue)
      }
      if (newMaxValue !== currentMaxValue) {
        onFilterChange('maxPrice', newMaxValue)
      }
    },
    [minPrice, maxPrice, onFilterChange, filters.minPrice, filters.maxPrice]
  )

  // Debounced version for input fields (but not for slider)
  const debouncedApplyFilters = useMemo(
    () => debounce((min: number, max: number) => applyFilters(min, max), 300),
    [applyFilters]
  )

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedApplyFilters.cancel()
    }
  }, [debouncedApplyFilters])

  // Handle slider change (while dragging) - only update local state
  const handleSliderChange = (newValue: number[]) => {
    setLocalRange(newValue)
  }

  // Handle slider commit (when user releases the slider) - apply immediately
  const handleSliderCommit = (newValue: number[]) => {
    setLocalRange(newValue)
    applyFilters(newValue[0], newValue[1])
  }

  const handleMinInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const numValue = Number(value)
    if (!isNaN(numValue) && numValue >= minPrice && numValue <= localRange[1]) {
      setLocalRange([numValue, localRange[1]])
      debouncedApplyFilters(numValue, localRange[1])
    }
  }

  const handleMaxInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const numValue = Number(value)
    if (!isNaN(numValue) && numValue <= maxPrice && numValue >= localRange[0]) {
      setLocalRange([localRange[0], numValue])
      debouncedApplyFilters(localRange[0], numValue)
    }
  }

  return (
    <div dir={dir}>
      <h3 className="text-foreground text-md mb-2 font-semibold">{t('priceRange.title')}</h3>
      <div className="mb-4 px-1">
        <Slider
          dir={dir}
          value={localRange}
          onValueChange={handleSliderChange}
          onValueCommit={handleSliderCommit}
          min={minPrice}
          max={maxPrice}
          step={1}
          className="w-full"
        />
      </div>
      <div className="flex items-center gap-1">
        <div className="relative flex-1">
          <Badge variant="secondary" className="absolute top-1/2 start-2 -translate-y-1/2 pointer-events-none py-0">
            {currencyToken}
          </Badge>
          <Input
            type="number"
            inputMode="numeric"
            value={localRange[0]}
            onChange={handleMinInputChange}
            min={minPrice}
            max={localRange[1]}
            className="text-foreground/70 [appearance:textfield] rounded-full ps-12 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
        </div>
        <span className="text-foreground/70 text-sm">{t('priceRange.to')}</span>
        <div className="relative flex-1">
          <Badge variant="secondary" className="absolute top-1/2 start-2 -translate-y-1/2 pointer-events-none py-0">
            {currencyToken}
          </Badge>
          <Input
            type="number"
            inputMode="numeric"
            value={localRange[1]}
            onChange={handleMaxInputChange}
            min={localRange[0]}
            max={maxPrice}
            className="text-foreground/70 [appearance:textfield] rounded-full ps-12 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
        </div>
      </div>
    </div>
  )
})
