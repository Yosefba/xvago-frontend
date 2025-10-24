import { useRef, useEffect, useCallback, memo, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Box, CircularProgress, Typography } from '@mui/material';
import { HotelCard } from './HotelCard';
import { HotelDto } from '../../types/searchResultDto';
import { useNavigate } from 'react-router-dom';

interface VirtualHotelListProps {
  hotels: HotelDto[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  isDialogOpen?: boolean;
}

const DESKTOP_ITEM_SIZE = 355;
const MOBILE_ITEM_SIZE = 550;
const OVERSCAN = 5;
const SCROLL_THRESHOLD = 800;

export const VirtualHotelList = memo(function VirtualHotelList({
  hotels,
  onLoadMore,
  hasMore,
  isLoading,
  isDialogOpen,
}: VirtualHotelListProps) {
  const scrollElementRef = useRef<HTMLDivElement>(null);
  const savedScrollPosition = useRef(0);
  const scrollPositionRestored = useRef(false);
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const itemSize = isMobile ? MOBILE_ITEM_SIZE : DESKTOP_ITEM_SIZE;

  const rowVirtualizer = useVirtualizer({
    count: hotels.length,
    getScrollElement: () => scrollElementRef.current,
    estimateSize: () => itemSize,
    overscan: OVERSCAN,
  });

  const handleHotelClick = useCallback(
    (hotelId: number) => {
      navigate(`./${hotelId}`);
    },
    [navigate],
  );

  // Restore scroll position on mount
  useEffect(() => {
    if (scrollPositionRestored.current || !scrollElementRef.current || hotels.length === 0) {
      return;
    }

    if (savedScrollPosition.current > 0) {
      requestAnimationFrame(() => {
        if (scrollElementRef.current) {
          scrollElementRef.current.scrollTop = savedScrollPosition.current;
          scrollPositionRestored.current = true;
        }
      });
    } else {
      scrollPositionRestored.current = true;
    }
  }, [hotels.length]);

  // Reset scroll position when dialog closes
  useEffect(() => {
    if (isDialogOpen === false) {
      savedScrollPosition.current = 0;
      scrollPositionRestored.current = false;
    }
  }, [isDialogOpen]);

  // Infinite scroll handler
  useEffect(() => {
    const scrollElement = scrollElementRef.current;
    if (!scrollElement) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollElement;

      // Save scroll position in memory
      savedScrollPosition.current = scrollTop;

      // Trigger load more when near bottom
      if (hasMore && !isLoading) {
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        if (distanceFromBottom < SCROLL_THRESHOLD) {
          onLoadMore();
        }
      }
    };

    scrollElement.addEventListener('scroll', handleScroll, { passive: true });
    return () => scrollElement.removeEventListener('scroll', handleScroll);
  }, [hasMore, isLoading, onLoadMore]);

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  if (hotels.length === 0) {
    return null;
  }

  return (
    <Box
      ref={scrollElementRef}
      sx={{
        height: '100%',
        overflow: 'auto',
        position: 'relative',
        WebkitOverflowScrolling: 'touch',
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '4px',
          '&:hover': {
            background: 'rgba(0, 0, 0, 0.3)',
          },
        },
      }}
    >
      <Box
        sx={{
          height: `${totalSize}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualItems.map(virtualItem => (
          <Box
            key={virtualItem.key}
            data-index={virtualItem.index}
            ref={rowVirtualizer.measureElement}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <HotelCard hotel={hotels[virtualItem.index]} onClick={handleHotelClick} />
          </Box>
        ))}

        {isLoading && (
          <Box
            sx={{
              position: 'absolute',
              top: `${totalSize}px`,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 3,
              gap: 2,
              backgroundColor: 'background.default',
            }}
          >
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary">
              Loading more hotels...
            </Typography>
          </Box>
        )}

        {!hasMore && hotels.length > 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: `${totalSize}px`,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 3,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              All hotels loaded
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
});
