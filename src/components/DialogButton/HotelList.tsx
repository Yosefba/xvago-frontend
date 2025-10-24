import { Box } from '@mui/material';
import { memo, useCallback } from 'react';
import { HotelCard } from '../HotelsList.tsx/HotelCard';
import { HotelListItem } from '../../types/responses';
import { useNavigate } from 'react-router-dom';
import { HotelDto } from '../../types/searchResultDto';
import { VirtualHotelList } from '../HotelsList.tsx/VirtualHotelList';

export interface HotelListProps {
  hotels: HotelDto[];
}

/**
 * Renders the grid of hotels. The component is memoised because the
 * `hotels` array is usually static for a given dialog instance.
 */
export const HotelList = memo(function HotelList({ hotels }: HotelListProps) {
  if (!hotels) {
    return null;
  }
  return (
    <Box>
      <VirtualHotelList hotels={hotels} onLoadMore={() => {}} hasMore={false} isLoading={false} />
    </Box>
  );
});
