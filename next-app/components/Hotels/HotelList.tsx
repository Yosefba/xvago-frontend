'use client';

import { memo } from 'react';
import { Box, Typography, Button, Skeleton } from '@mui/material';
import { SearchX } from 'lucide-react';
import { HotelDto } from '@/lib/api/hotels';
import { VirtualHotelList } from './VirtualHotelList';

export interface HotelListProps {
  hotels?: HotelDto[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  initialLoading?: boolean;
  isDialogOpen?: boolean;
  scrollKey?: string;
  onScroll?: (scrollTop: number) => void;
  searchId?: string;
  sx?: any;
}

/**
 * HotelList renders a virtualized list of hotels.
 * It supports infinite scroll pagination and scroll restoration.
 *
 * The component passes through pagination callbacks to VirtualHotelList
 * which handles the actual infinite scroll implementation.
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
  sx,
}: HotelListProps) {
  const hasNoHotels = !hotels || hotels.length === 0;
  const showEmptyState = hasNoHotels && !initialLoading;
  const showLoadingSkeleton = initialLoading;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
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
          <SearchX size={64} strokeWidth={1.5} style={{ color: '#94a3b8', marginBottom: 24 }} />
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600, color: 'text.primary' }}>
            No hotels found
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary', maxWidth: 400 }}>
            We couldn't find any hotels matching your criteria. Try adjusting your search dates or location.
          </Typography>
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
  );
});
