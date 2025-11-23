import { memo } from 'react';
import { Box, SxProps, Theme, useMediaQuery, useTheme, Typography, Button, Skeleton } from '@mui/material';
import { HotelDto, HotelFilters, AvailableFilters } from '../../types/searchResultDto';
import { VirtualHotelList } from '../HotelsList.tsx/VirtualHotelList';
import { FilterSidebar } from '../HotelFilters/FilterSidebar';
import { MobileFilterDrawer } from '../HotelFilters/MobileFilterDrawer';
import { SearchX } from 'lucide-react';

export interface HotelListProps {
  hotels?: HotelDto[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  initialLoading?: boolean; // True during initial fetch
  isDialogOpen?: boolean;
  scrollKey?: string;
  onScroll?: (scrollTop: number) => void;
  searchId?: string;
  // Filter props
  filters?: HotelFilters;
  availableFilters?: AvailableFilters | null;
  loadingFilters?: boolean;
  applyingFilters?: boolean;
  activeFilterCount?: number;
  hasFilters?: boolean;
  onFilterChange?: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void;
  onClearFilters?: () => void;
  sx?: SxProps<Theme>;
}

/**
 * HotelList renders a virtualized list of hotels within the dialog.
 * It supports infinite scroll pagination and scroll restoration.
 *
 * The component passes through pagination callbacks to VirtualHotelList
 * which handles the actual infinite scroll implementation.
 *
 * On desktop, it displays a FilterSidebar alongside the hotel list.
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
  sx,
}: HotelListProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const hasNoHotels = !hotels || hotels.length === 0;
  const showEmptyState = hasNoHotels && !initialLoading && !applyingFilters;
  const showLoadingSkeleton = initialLoading || (hasNoHotels && applyingFilters);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'row', position: 'relative' }}>
      {/* Filter Sidebar - Desktop only */}
      {!isMobile && (
        <FilterSidebar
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

      {/* Mobile Filter Drawer - Mobile only */}
      {isMobile && (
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
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {showLoadingSkeleton ? (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 2 }}>
                <Skeleton variant="rectangular" width={200} height={150} sx={{ borderRadius: 2 }} />
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Skeleton variant="text" width="60%" height={32} />
                  <Skeleton variant="text" width="40%" height={24} />
                  <Skeleton variant="text" width="80%" height={20} />
                  <Skeleton variant="text" width="30%" height={28} />
                </Box>
              </Box>
            ))}
          </Box>
        ) : showEmptyState ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              p: 4,
              textAlign: 'center',
            }}
          >
            <SearchX size={64} strokeWidth={1.5} style={{ color: theme.palette.text.secondary, marginBottom: 24 }} />
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 600, color: 'text.primary' }}>
              No hotels found
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary', maxWidth: 400 }}>
              We couldn't find any hotels matching your criteria. Try adjusting your filters or changing your search dates.
            </Typography>
            {hasFilters && (
              <Button variant="outlined" onClick={onClearFilters} sx={{ mt: 1 }}>
                Clear all filters
              </Button>
            )}
          </Box>
        ) : (
          <VirtualHotelList
            hotels={hotels || []}
            onLoadMore={onLoadMore}
            hasMore={hasMore}
            isLoading={isLoading}
            isDialogOpen={isDialogOpen}
            scrollKey={scrollKey}
            onScroll={onScroll}
            searchId={searchId}
            sx={sx}
          />
        )}
      </Box>
    </Box>
  );
});
