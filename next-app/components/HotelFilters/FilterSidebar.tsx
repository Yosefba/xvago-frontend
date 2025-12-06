import { memo } from 'react';
import { Filter, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { HotelFilters, AvailableFilters } from '@/types/searchResultDto';
import { HotelNameFilter } from './HotelNameFilter';
import { PriceRangeFilter } from './PriceRangeFilter';
import { StarRatingFilter } from './StarRatingFilter';
import { PropertyTypeFilter } from './PropertyTypeFilter';
import { MealPlanFilter } from './MealPlanFilter';
import { AmenitiesFilter } from './AmenitiesFilter';
import { FreeCancellationFilter } from './FreeCancellationFilter';

interface FilterSidebarProps {
  filters: HotelFilters;
  availableFilters: AvailableFilters | null;
  loadingFilters: boolean;
  applyingFilters: boolean;
  activeFilterCount: number;
  hasFilters: boolean;
  onFilterChange: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void;
  onClearFilters: () => void;
}

const FilterSkeleton = () => (
  <div className="mb-6">
    <Skeleton className="h-6 w-2/5 mb-3" />
    <Skeleton className="h-5 mb-2" />
    <Skeleton className="h-5 mb-2" />
    <Skeleton className="h-5" />
  </div>
);

export const FilterSidebar = memo(function FilterSidebar({
  filters,
  availableFilters,
  loadingFilters,
  applyingFilters,
  activeFilterCount,
  hasFilters,
  onFilterChange,
  onClearFilters,
}: FilterSidebarProps) {
  return (
    <div className="scrollable-thin w-[280px] min-w-[280px] h-full border-r overflow-y-auto p-6 relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <h2 className="text-lg font-semibold">Filters</h2>
          {activeFilterCount > 0 && (
            <Badge variant="default" className="ml-2">
              {activeFilterCount}
            </Badge>
          )}
        </div>

        {hasFilters && (
          <Button size="sm" variant="ghost" onClick={onClearFilters} className="h-auto px-2 py-1">
            <X className="w-4 h-4 mr-1" />
            Clear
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
              <PropertyTypeFilter filters={filters} availableKinds={availableFilters.kinds} onFilterChange={onFilterChange} />
              <Separator className="my-6" />
            </>
          )}

          {/* Star Rating */}
          {availableFilters.starRatings.length > 0 && (
            <>
              <StarRatingFilter filters={filters} availableRatings={availableFilters.starRatings} onFilterChange={onFilterChange} />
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
              <MealPlanFilter filters={filters} availableMealPlans={availableFilters.mealPlans} onFilterChange={onFilterChange} />
              <Separator className="my-6" />
            </>
          )}

          {/* Amenities */}
          {availableFilters.features.length > 0 && (
            <AmenitiesFilter filters={filters} availableFeatures={availableFilters.features} onFilterChange={onFilterChange} />
          )}
        </>
      ) : (
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground">No filters available</p>
        </div>
      )}
    </div>
  );
});
