import { memo } from 'react';
import { Box } from '@mui/material';
import { HotelDto } from '../../types/searchResultDto';
import { VirtualHotelList } from '../HotelsList.tsx/VirtualHotelList';

export interface HotelListProps {
  hotels?: HotelDto[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  isDialogOpen?: boolean;
  scrollKey?: string;
  onScroll?: (scrollTop: number) => void;
}

/**
 * HotelList renders a virtualized list of hotels within the dialog.
 * It supports infinite scroll pagination and scroll restoration.
 *
 * The component passes through pagination callbacks to VirtualHotelList
 * which handles the actual infinite scroll implementation.
 */
export const HotelList = memo(function HotelList({ hotels, onLoadMore, hasMore, isLoading, isDialogOpen, scrollKey, onScroll }: HotelListProps) {
  if (!hotels || hotels.length === 0) {
    return null;
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <VirtualHotelList
        hotels={hotels}
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        isLoading={isLoading}
        isDialogOpen={isDialogOpen}
        scrollKey={scrollKey}
        onScroll={onScroll}
      />
    </Box>
  );
});
