'use client'

import { memo, type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { HotelDto, HotelFilters, AvailableFilters, type HotelIdentifier } from '@/types/searchResultDto'
import { VirtualHotelList } from '../HotelsList/VirtualHotelList'
import { FilterSidebar } from '../HotelFilters/FilterSidebar'
import { MobileFilterDrawer } from '../HotelFilters/MobileFilterDrawer'
import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

export interface HotelListProps {
  hotels?: HotelDto[]
  onLoadMore: () => void
  hasMore: boolean
  isLoading: boolean
  initialLoading?: boolean
  isDialogOpen?: boolean
  scrollKey?: string
  onScroll?: (scrollTop: number) => void
  onHotelClick?: (hotelId: HotelIdentifier) => void
  searchId?: string
  // Filter props
  filters?: HotelFilters
  availableFilters?: AvailableFilters | null
  loadingFilters?: boolean
  applyingFilters?: boolean
  activeFilterCount?: number
  hasFilters?: boolean
  onFilterChange?: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void
  onClearFilters?: () => void
  showMobileFilterDrawer?: boolean
  className?: string
  filterSidebarClassName?: string
  resultsHeader?: ReactNode
  /** Optional: Scroll container ref for dialog context. If not provided, window scroll is used. */
  scrollContainerRef?: React.RefObject<HTMLElement | null>
}

/**
 * HotelList renders a virtualized list of hotels.
 * Uses window scroll by default (unified for mobile & desktop).
 * Accepts optional scrollContainerRef for dialog context (container scroll).
 *
 * On desktop, it displays a FilterSidebar alongside the hotel list.
 * On mobile, it displays a MobileFilterDrawer (floating button + drawer).
 * Only one filter surface is mounted at a time to avoid duplicated local filter state.
 */
export const HotelList = memo(function HotelList({
  hotels,
  onLoadMore,
  hasMore,
  isLoading,
  initialLoading = false,
  isDialogOpen,
  scrollKey,
  onScroll,
  onHotelClick,
  searchId,
  // Filter props
  filters = {},
  availableFilters = null,
  loadingFilters = false,
  applyingFilters = false,
  activeFilterCount = 0,
  hasFilters = false,
  onFilterChange = () => {},
  onClearFilters = () => {},
  showMobileFilterDrawer = true,
  className,
  filterSidebarClassName,
  resultsHeader,
  scrollContainerRef,
}: HotelListProps) {
  const t = useTranslations('dialogHotelList')
  const isMobile = useIsMobile()

  const hasNoHotels = !hotels || hotels.length === 0
  const showEmptyState = hasNoHotels && !initialLoading && !applyingFilters
  const showLoadingSkeleton = initialLoading || (hasNoHotels && applyingFilters)

  return (
    <div
      className={cn(
        'bg-background relative w-full',
        // Grid layout: sidebar column (auto) + content column (1fr)
        // On mobile, sidebar is hidden so effectively single column
        'md:grid md:grid-cols-[auto_1fr]',
        className
      )}
    >
      {/* Filter Sidebar - Desktop only */}
      {!isMobile && (
        <FilterSidebar
          filters={filters}
          availableFilters={availableFilters}
          loadingFilters={loadingFilters}
          activeFilterCount={activeFilterCount}
          hasFilters={hasFilters}
          onFilterChange={onFilterChange}
          onClearFilters={onClearFilters}
          className={cn('hidden md:block', filterSidebarClassName)}
        />
      )}

      {/* Mobile Filter Drawer - Mobile only */}
      {isMobile && showMobileFilterDrawer && (
        <MobileFilterDrawer
          filters={filters}
          availableFilters={availableFilters}
          loadingFilters={loadingFilters}
          applyingFilters={applyingFilters}
          activeFilterCount={activeFilterCount}
          hasFilters={hasFilters}
          onFilterChange={onFilterChange}
          onClearFilters={onClearFilters}
        />
      )}

      {/* Hotel List, Loading Skeleton, or Empty State */}
      <div>
        {resultsHeader}
        {showLoadingSkeleton ? (
          <div className="flex flex-col gap-2 p-2 pt-16 md:pt-16">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex gap-2">
                <Skeleton className="h-[150px] w-[200px] rounded-lg" />
                <div className="flex flex-1 flex-col gap-1">
                  <Skeleton className="h-8 w-[60%]" />
                  <Skeleton className="h-6 w-[40%]" />
                  <Skeleton className="h-5 w-[80%]" />
                  <Skeleton className="h-7 w-[30%]" />
                </div>
              </div>
            ))}
          </div>
        ) : showEmptyState ? (
          <div className="flex h-full flex-col items-center justify-center p-4 pt-16 text-center md:pt-16">
            <SearchX size={64} strokeWidth={1.5} className="text-muted-foreground mb-6" />
            <h6 className="text-foreground mb-1 text-lg font-semibold">{t('emptyTitle')}</h6>
            <p className="text-muted-foreground mb-3 max-w-[400px]">{t('emptyDescription')}</p>
            {hasFilters && (
              <Button variant="outline" onClick={onClearFilters} className="mt-1">
                {t('clearFilters')}
              </Button>
            )}
          </div>
        ) : (
          <VirtualHotelList
            hotels={hotels || []}
            onLoadMore={onLoadMore}
            hasMore={hasMore}
            isLoading={isLoading}
            isDialogOpen={isDialogOpen}
            scrollKey={scrollKey}
            onScroll={onScroll}
            onHotelClick={onHotelClick}
            searchId={searchId}
            scrollContainerRef={scrollContainerRef}
          />
        )}
      </div>
    </div>
  )
})
