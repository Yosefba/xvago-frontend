import { memo } from 'react';
import { Box, Typography, Button, Divider, Skeleton, Paper, Badge } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import ClearIcon from '@mui/icons-material/Clear';
import { HotelFilters, AvailableFilters } from '../../types/searchResultDto';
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
  <Box sx={{ mb: 3 }}>
    <Skeleton variant="text" width="40%" height={24} sx={{ mb: 1.5 }} />
    <Skeleton variant="rectangular" height={20} sx={{ mb: 1 }} />
    <Skeleton variant="rectangular" height={20} sx={{ mb: 1 }} />
    <Skeleton variant="rectangular" height={20} />
  </Box>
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
    <Paper
      elevation={2}
      className="scrollable-thin"
      sx={{
        width: 280,
        minWidth: 280,
        height: '100%',
        borderRight: '1px solid',
        borderColor: 'divider',
        overflowY: 'auto',
        p: 3,
        position: 'relative',
        borderRadius: 0,
        backgroundColor: theme => theme.palette.background.default,
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterListIcon />
          <Typography variant="h6" fontWeight={600}>
            Filters
          </Typography>
          {activeFilterCount > 0 && (
            <Badge
              badgeContent={activeFilterCount}
              color="primary"
              sx={{
                '& .MuiBadge-badge': {
                  position: 'relative',
                  transform: 'none',
                  ml: 1,
                },
              }}
            />
          )}
        </Box>

        {hasFilters && (
          <Button size="small" onClick={onClearFilters} startIcon={<ClearIcon />} sx={{ minWidth: 'auto' }}>
            Clear
          </Button>
        )}
      </Box>

      {/* Applying filters indicator */}
      {/* {applyingFilters && (
        <Box
          sx={{
            mb: 2,
            p: 1,
            bgcolor: 'action.hover',
            borderRadius: 1,
            textAlign: 'center',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Applying filters...
          </Typography>
        </Box>
      )} */}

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
          <Divider sx={{ my: 3 }} />

          {/* Property Type */}
          {availableFilters.kinds.length > 0 && (
            <>
              <PropertyTypeFilter filters={filters} availableKinds={availableFilters.kinds} onFilterChange={onFilterChange} />
              <Divider sx={{ my: 3 }} />
            </>
          )}

          {/* Star Rating */}
          {availableFilters.starRatings.length > 0 && (
            <>
              <StarRatingFilter filters={filters} availableRatings={availableFilters.starRatings} onFilterChange={onFilterChange} />
              <Divider sx={{ my: 3 }} />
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
              <Divider sx={{ my: 3 }} />
            </>
          )}

          {/* Free Cancellation */}
          <FreeCancellationFilter filters={filters} onFilterChange={onFilterChange} />
          <Divider sx={{ my: 3 }} />

          {/* Meal Plans */}
          {availableFilters.mealPlans.length > 0 && (
            <>
              <MealPlanFilter filters={filters} availableMealPlans={availableFilters.mealPlans} onFilterChange={onFilterChange} />
              <Divider sx={{ my: 3 }} />
            </>
          )}

          {/* Amenities */}
          {availableFilters.features.length > 0 && (
            <>
              <AmenitiesFilter filters={filters} availableFeatures={availableFilters.features} onFilterChange={onFilterChange} />
            </>
          )}
        </>
      ) : (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            No filters available
          </Typography>
        </Box>
      )}
    </Paper>
  );
});
