'use client'

import { memo } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Filter, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { HotelFilters, AvailableFilters } from '@/types/searchResultDto'
import { getDirection } from '@/i18n/shared'
import { cn } from '@/lib/utils'
import { HotelNameFilter } from './HotelNameFilter'
import { PriceRangeFilter } from './PriceRangeFilter'
import { StarRatingFilter } from './StarRatingFilter'
import { PropertyTypeFilter } from './PropertyTypeFilter'
import { MealPlanFilter } from './MealPlanFilter'
import { AmenitiesFilter } from './AmenitiesFilter'
import { FreeCancellationFilter } from './FreeCancellationFilter'

interface FilterSidebarProps {
  filters: HotelFilters
  availableFilters: AvailableFilters | null
  loadingFilters: boolean
  activeFilterCount: number
  hasFilters: boolean
  onFilterChange: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void
  onClearFilters: () => void
  className?: string
}

const FilterSkeleton = () => (
  <div className="mb-6">
    <Skeleton className="mb-3 h-6 w-2/5" />
    <Skeleton className="mb-2 h-5" />
    <Skeleton className="mb-2 h-5" />
    <Skeleton className="h-5" />
  </div>
)

export const FilterSidebar = memo(function FilterSidebar({
  filters,
  availableFilters,
  activeFilterCount,
  hasFilters,
  onFilterChange,
  onClearFilters,
  loadingFilters,
  className,
}: FilterSidebarProps) {
  const t = useTranslations('filters')
  const locale = useLocale()
  const dir = getDirection(locale)

  return (
    <div
      dir={dir}
      className={cn(
        'sticky top-[var(--header-height,0px)] h-[calc(100vh-var(--header-height,0px))] w-[280px] min-w-[280px] border-e',
        className
      )}
    >
      <ScrollArea
        dir={dir}
        className={cn(
          'scrollable-thin h-full',
          '[&>[data-slot=scroll-area-viewport]>div]:w-full',
          '[&>[data-slot=scroll-area-viewport]>div]:p-6',
        )}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="text-foreground h-5 w-5" />
            <h2 className="text-foreground text-lg font-semibold">{t('title')}</h2>
            {activeFilterCount > 0 && (
              <Badge variant="default" className="ms-2">
                {activeFilterCount}
              </Badge>
            )}
          </div>

          {hasFilters && (
            <Button size="sm" variant="ghost" onClick={onClearFilters} className="h-auto px-2 py-1">
              <X className="me-1 h-4 w-4" />
              {t('clear')}
            </Button>
          )}
        </div>

        {/* Filter Sections */}
        {loadingFilters ? (
          <>
            <FilterSkeleton />
            <FilterSkeleton />
            <FilterSkeleton />
            <FilterSkeleton />
          </>
        ) : availableFilters ? (
          <>
            {/* Hotel Name Search */}
            <HotelNameFilter filters={filters} onFilterChange={onFilterChange} />
            <Separator className="my-6" />

            {/* Property Type */}
            {availableFilters.kinds.length > 0 && (
              <>
                <PropertyTypeFilter
                  filters={filters}
                  availableKinds={availableFilters.kinds}
                  onFilterChange={onFilterChange}
                />
                <Separator className="my-6" />
              </>
            )}

            {/* Star Rating */}
            {availableFilters.starRatings.length > 0 && (
              <>
                <StarRatingFilter
                  filters={filters}
                  availableRatings={availableFilters.starRatings}
                  onFilterChange={onFilterChange}
                />
                <Separator className="my-6" />
              </>
            )}

            {/* Price Range */}
            {availableFilters.priceRange && (
              <>
                <PriceRangeFilter
                  filters={filters}
                  minPrice={availableFilters.priceRange.min}
                  maxPrice={availableFilters.priceRange.max}
                  onFilterChange={onFilterChange}
                />
                <Separator className="my-6" />
              </>
            )}

            {/* Free Cancellation */}
            <FreeCancellationFilter filters={filters} onFilterChange={onFilterChange} />
            <Separator className="my-6" />

            {/* Meal Plans */}
            {availableFilters.mealPlans.length > 0 && (
              <>
                <MealPlanFilter
                  filters={filters}
                  availableMealPlans={availableFilters.mealPlans}
                  onFilterChange={onFilterChange}
                />
                <Separator className="my-6" />
              </>
            )}

            {/* Amenities */}
            {availableFilters.features.length > 0 && (
              <AmenitiesFilter
                filters={filters}
                availableFeatures={availableFilters.features}
                onFilterChange={onFilterChange}
              />
            )}
          </>
        ) : (
          <div className="py-8 text-center">
            <p className="text-muted-foreground text-sm">{t('none')}</p>
          </div>
        )}
      </ScrollArea>
    </div>
  )
})
