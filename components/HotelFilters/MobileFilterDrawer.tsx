'use client'

import { memo, useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Drawer } from 'vaul'
import { ArrowLeft, Filter } from 'lucide-react'
import { HotelFilters, AvailableFilters } from '@/types/searchResultDto'
import { HotelNameFilter } from './HotelNameFilter'
import { PriceRangeFilter } from './PriceRangeFilter'
import { StarRatingFilter } from './StarRatingFilter'
import { PropertyTypeFilter } from './PropertyTypeFilter'
import { MealPlanFilter } from './MealPlanFilter'
import { AmenitiesFilter } from './AmenitiesFilter'
import { FreeCancellationFilter } from './FreeCancellationFilter'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useTopBarStore } from '@/stores/topBarStore'
import { cn } from '@/lib/utils'

interface MobileFilterDrawerProps {
  filters: HotelFilters
  availableFilters: AvailableFilters | null
  loadingFilters: boolean
  applyingFilters: boolean
  activeFilterCount: number
  hasFilters: boolean
  onFilterChange: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void
  onClearFilters: () => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  showTopBarAction?: boolean
  className?: string
}

export const MobileFilterDrawer = memo(function MobileFilterDrawer({
  filters,
  availableFilters,
  activeFilterCount,
  hasFilters,
  onFilterChange,
  onClearFilters,
  applyingFilters,
  open,
  onOpenChange,
  showTopBarAction = true,
  className,
}: MobileFilterDrawerProps) {
  const t = useTranslations('filters')
  const [internalOpen, setInternalOpen] = useState(false)
  const setCustomAction = useTopBarStore(state => state.setCustomAction)
  const isOpen = open ?? internalOpen

  const setIsOpen = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) {
        setInternalOpen(nextOpen)
      }

      onOpenChange?.(nextOpen)
    },
    [onOpenChange, open]
  )

  // Sync button to TopBar
  useEffect(() => {
    if (!showTopBarAction) {
      setCustomAction(null)
      return
    }

    setCustomAction(
      <Button
        aria-label={t('ariaLabel')}
        onClick={() => setIsOpen(true)}
        size="icon"
        variant="secondary"
        className="rounded-full bg-transparent"
      >
        <div className="relative">
          <Filter className="size-5.25" strokeWidth={1.5} />
          {activeFilterCount > 0 && (
            <Badge
              variant="default"
              className={cn(
                'absolute -top-1 -right-1',
                'h-3.5 w-3.5 p-0',
                'flex items-center justify-center',
                'text-[9px] font-semibold',
                'rounded-full',
                'border-background border'
              )}
            >
              {activeFilterCount}
            </Badge>
          )}
        </div>
      </Button>
    )

    return () => setCustomAction(null)
  }, [activeFilterCount, setIsOpen, setCustomAction, showTopBarAction, t])

  return (
    <div className={cn(className)}>
      {/* Drawer */}
      <Drawer.Root
        open={isOpen}
        onOpenChange={setIsOpen}
        dismissible
        shouldScaleBackground
        autoFocus
        repositionInputs={false}
      >
        <Drawer.Portal>
          {/* Overlay */}
          <Drawer.Overlay
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(2px)',
              zIndex: 1400,
            }}
          />

          {/* Drawer Content */}
          <Drawer.Content
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              maxHeight: '90dvh',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'var(--background)',
              borderTopLeftRadius: '32px',
              borderTopRightRadius: '32px',
              zIndex: 1500,
              outline: 'none',
            }}
          >
            {/* Header */}
            <div className="grid grid-cols-[40px_1fr_40px] items-center border-b px-4 py-2">
              <div className="flex justify-start">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  className="text-foreground hover:bg-accent hover:text-foreground size-8 rounded-full"
                >
                  <ArrowLeft className="size-5" />
                </Button>
              </div>
              <Drawer.Title asChild>
                <h2 className="text-md text-center font-semibold">{t('title')}</h2>
              </Drawer.Title>
              <div />
            </div>

            {/* Scrollable Filter Content */}
            <div
              className={cn(
                'flex-1 overflow-y-auto overscroll-contain px-6 py-4',
                '[&::-webkit-scrollbar]:w-1.5',
                '[&::-webkit-scrollbar-track]:bg-transparent',
                '[&::-webkit-scrollbar-thumb]:rounded-sm [&::-webkit-scrollbar-thumb]:bg-black/12',
                '[&::-webkit-scrollbar-thumb]:hover:bg-black/18'
              )}
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {availableFilters ? (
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
                    <>
                      <AmenitiesFilter
                        filters={filters}
                        availableFeatures={availableFilters.features}
                        onFilterChange={onFilterChange}
                      />
                    </>
                  )}
                </>
              ) : (
                <div className="py-16 text-center">
                  <p className="text-muted-foreground text-sm">{t('none')}</p>
                </div>
              )}

              {/* Bottom padding for safe scrolling */}
              <div className="h-6" />
            </div>

            {/* Footer with Apply and Clear Buttons */}
            <div className="border-border bg-background flex items-center gap-3 border-t p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
              {hasFilters && (
                <Button
                  variant="ghost"
                  onClick={onClearFilters}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground h-12 flex-1 text-base font-medium"
                >
                  {t('clear')}
                </Button>
              )}
              <Button
                className={cn(
                  'h-12 rounded-lg text-base font-semibold shadow-none hover:shadow-none',
                  hasFilters ? 'flex-[2]' : 'w-full'
                )}
                variant="default"
                size="lg"
                onClick={() => setIsOpen(false)}
                disabled={applyingFilters}
              >
                {applyingFilters ? t('applying') : t('showResults')}
              </Button>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
})
