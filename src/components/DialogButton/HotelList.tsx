import { memo } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { HotelDto, HotelFilters, AvailableFilters } from '../../types/searchResultDto';
import { VirtualHotelList } from '../HotelsList.tsx/VirtualHotelList';
import { FilterSidebar } from '../HotelFilters/FilterSidebar';
import { MobileFilterDrawer } from '../HotelFilters/MobileFilterDrawer';

export interface HotelListProps {
  hotels?: HotelDto[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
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
}: HotelListProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  if (!hotels || hotels.length === 0) {
    return null;
  }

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

      {/* Hotel List */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <VirtualHotelList
          hotels={hotels}
          onLoadMore={onLoadMore}
          hasMore={hasMore}
          isLoading={isLoading}
          isDialogOpen={isDialogOpen}
          scrollKey={scrollKey}
          onScroll={onScroll}
          searchId={searchId}
        />
      </Box>
    </Box>
  );
});
