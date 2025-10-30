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
  scrollKey?: string;
  onScroll?: (scrollTop: number) => void;
}

const DESKTOP_ITEM_SIZE = 353;
const MOBILE_ITEM_SIZE = 600;
const OVERSCAN = 5;
const SCROLL_THRESHOLD = 800;

export const VirtualHotelList = memo(function VirtualHotelList({
  hotels,
  onLoadMore,
  hasMore,
  isLoading,
  isDialogOpen,
  scrollKey,
  onScroll,
}: VirtualHotelListProps) {
  const scrollElementRef = useRef<HTMLDivElement>(null);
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

  // Helper functions for scroll position persistence
  const getStorageKey = useCallback(() => {
    return scrollKey ? `hotel-list-scroll-${scrollKey}` : null;
  }, [scrollKey]);

  const saveScrollPosition = useCallback(
    (position: number) => {
      const key = getStorageKey();
      if (key && scrollElementRef.current) {
        try {
          // Calculate which item index is at the top of the viewport
          const scrollTop = position;
          const itemIndex = Math.floor(scrollTop / itemSize);
          const offsetWithinItem = scrollTop % itemSize;

          sessionStorage.setItem(key, JSON.stringify({
            scrollTop: position,
            itemIndex,
            offsetWithinItem,
          }));
        } catch (error) {
          console.warn('Failed to save scroll position:', error);
        }
      }
    },
    [getStorageKey, itemSize],
  );

  const getSavedScrollPosition = useCallback((): { scrollTop: number; itemIndex: number; offsetWithinItem: number } | null => {
    const key = getStorageKey();
    if (!key) return null;

    try {
      const saved = sessionStorage.getItem(key);
      if (!saved) return null;

      const parsed = JSON.parse(saved);
      return {
        scrollTop: parsed.scrollTop || 0,
        itemIndex: parsed.itemIndex || 0,
        offsetWithinItem: parsed.offsetWithinItem || 0,
      };
    } catch (error) {
      console.warn('Failed to get saved scroll position:', error);
      return null;
    }
  }, [getStorageKey]);

  const clearScrollPosition = useCallback(() => {
    const key = getStorageKey();
    if (key) {
      try {
        sessionStorage.removeItem(key);
      } catch (error) {
        console.warn('Failed to clear scroll position:', error);
      }
    }
  }, [getStorageKey]);

  const handleHotelClick = useCallback(
    (hotelId: number) => {
      // Save current scroll position before navigating
      if (scrollElementRef.current) {
        saveScrollPosition(scrollElementRef.current.scrollTop);
      }
      navigate(`./${hotelId}`);
    },
    [navigate, saveScrollPosition],
  );

  // Restore scroll position on mount
  useEffect(() => {
    if (scrollPositionRestored.current || !scrollElementRef.current || hotels.length === 0) {
      return;
    }

    const savedPosition = getSavedScrollPosition();
    if (savedPosition && savedPosition.itemIndex > 0) {
      // Use scrollToIndex for accurate restoration
      // Wait for virtualizer to initialize and measure items
      const timeoutId = setTimeout(() => {
        rowVirtualizer.scrollToIndex(savedPosition.itemIndex, {
          align: 'start',
          behavior: 'auto',
        });

        // Fine-tune with the offset within the item
        requestAnimationFrame(() => {
          if (scrollElementRef.current) {
            scrollElementRef.current.scrollTop += savedPosition.offsetWithinItem;
            scrollPositionRestored.current = true;
          }
        });
      }, 50);

      return () => clearTimeout(timeoutId);
    } else {
      scrollPositionRestored.current = true;
    }
  }, [hotels.length, getSavedScrollPosition, rowVirtualizer]);

  // Reset scroll position when dialog closes
  useEffect(() => {
    if (isDialogOpen === false) {
      clearScrollPosition();
      scrollPositionRestored.current = false;
    }
  }, [isDialogOpen, clearScrollPosition]);

  // Infinite scroll handler
  useEffect(() => {
    const scrollElement = scrollElementRef.current;
    if (!scrollElement) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollElement;

      // Save scroll position to sessionStorage
      saveScrollPosition(scrollTop);

      // Notify parent component of scroll position
      onScroll?.(scrollTop);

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
  }, [hasMore, isLoading, onLoadMore, saveScrollPosition, onScroll]);

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  if (hotels.length === 0) {
    return null;
  }

  return (
    <Box
      ref={scrollElementRef}
      pt={8}
      sx={{
        height: '100%',
        overflow: 'auto',
        position: 'relative',
        WebkitOverflowScrolling: 'touch',
        '&::-webkit-scrollbar': {
          ...(!isMobile && { width: '8px' }),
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
