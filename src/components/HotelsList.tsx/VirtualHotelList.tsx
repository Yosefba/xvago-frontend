import { useRef, useEffect, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Box } from '@mui/material';
import { HotelCard } from './HotelCard';
import { HotelDto } from '../../types/searchResultDto';
import { useNavigate } from 'react-router-dom';

interface VirtualHotelListProps {
  hotels: HotelDto[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
}

const DESKTOP_ITEM_SIZE = 350;
const MOBILE_ITEM_SIZE = 550;

export function VirtualHotelList({ hotels, onLoadMore, hasMore, isLoading }: VirtualHotelListProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const isMobile = window.innerWidth < 768;
  const itemSize = isMobile ? MOBILE_ITEM_SIZE : DESKTOP_ITEM_SIZE;
  const navigate = useNavigate();
  const virtualizer = useVirtualizer({
    count: hotels.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemSize,
    overscan: 3,
  });

  useEffect(() => {
    const items = virtualizer.getVirtualItems();
    if (!items.length) return;

    const lastItem = items[items.length - 1];
    if (lastItem && lastItem.index >= hotels.length - 5 && hasMore && !isLoading) {
      onLoadMore();
    }
  }, [virtualizer.getVirtualItems(), hotels.length, hasMore, isLoading, onLoadMore]);

  const handleClick = useCallback(
    (hid: number) => {
      navigate(`./${hid}`);
    },
    [navigate],
  );

  if (hotels.length === 0) return null;

  return (
    <Box
      ref={parentRef}
      sx={{
        overflow: 'auto',
        width: '100%',
      }}
    >
      <Box
        sx={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map(virtualItem => (
          <Box
            key={virtualItem.key}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <HotelCard hotel={hotels[virtualItem.index]} onClick={handleClick} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
