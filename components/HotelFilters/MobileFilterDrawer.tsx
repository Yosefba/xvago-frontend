'use client'

import { memo, useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { createPortal } from 'react-dom'
import { Drawer } from 'vaul'
import { X, Filter, Trash2 } from 'lucide-react'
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
  className,
}: MobileFilterDrawerProps) {
  const t = useTranslations('filters')
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Ensure we're in the browser before rendering portal
  // Use startTransition to avoid synchronous setState in effect
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Use requestAnimationFrame to defer state update
      requestAnimationFrame(() => {
        setMounted(true)
      })
    }
  }, [])

  const floatingButton = (
    <Button
      aria-label={t('ariaLabel')}
      onClick={() => setIsOpen(true)}
      size="icon"
      variant={'secondary'}
      className={cn(
        'fixed right-4 bottom-4 z-[1300]',
        'h-14 w-14 rounded-full',
        'border-border bg-background/80 border backdrop-blur-md',
        'shadow-xs hover:shadow-md',
        'transition-all duration-200 ease-in-out',
        'hover:text-foreground'
      )}
    >
      <div className="relative">
        <Filter className="size-5" />
        {activeFilterCount > 0 && (
          <Badge
            variant="default"
            className={cn(
              'absolute -top-2 -right-2',
              'h-2 w-2 p-1',
              'flex items-center justify-center',
              'text-[8px] font-semibold',
              'rounded-full'
            )}
          >
            {activeFilterCount}
          </Badge>
        )}
      </div>
    </Button>
  )

  return (
    <div className={cn(className)}>
      {/* Floating Action Button - rendered via portal to escape overflow containers */}
      {mounted && typeof window !== 'undefined' && createPortal(floatingButton, document.body)}

      {/* Drawer */}
      <Drawer.Root
        open={isOpen}
        onOpenChange={setIsOpen}
        dismissible
        shouldScaleBackground
        autoFocus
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
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'var(--background)',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              zIndex: 1500,
              outline: 'none',
            }}
          >
            {/* Drag Handle */}
            <div className="flex cursor-grab justify-center pt-6 pb-4 active:cursor-grabbing">
              <div className="h-1 w-10 rounded-full bg-black/12" />
            </div>

            {/* Header */}
            <div className="border-border flex items-center justify-between border-b px-6 pb-4">
              <div className="flex items-center gap-3">
                <Filter className="h-5 w-5" />
                <Drawer.Title asChild>
                  <h2 className="text-lg font-semibold">{t('title')}</h2>
                </Drawer.Title>
                {activeFilterCount > 0 && (
                  <Badge variant="default" className="relative transform-none">
                    {activeFilterCount}
                  </Badge>
                )}
              </div>

              <div className="flex gap-2">
                {hasFilters && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onClearFilters}
                    className="text-muted-foreground hover:text-foreground hover:bg-accent"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {t('clear')}
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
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

            {/* Footer with Apply Button */}
            <div className="border-border bg-background border-t p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
              <Button
                className="h-12 w-full rounded-lg text-base font-semibold shadow-none hover:shadow-none"
                variant="default"
                size="lg"
                onClick={() => setIsOpen(false)}
                disabled={applyingFilters}
              >
                {applyingFilters
                  ? t('applying')
                  : activeFilterCount > 0
                    ? t('showResultsWithCount', { count: activeFilterCount })
                    : t('showResults')}
              </Button>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
})
