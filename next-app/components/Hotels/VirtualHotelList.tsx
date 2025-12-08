'use client';

import { useRef, useEffect, useCallback, memo, useState, useMemo } from 'react';
import { useVirtualizer, VirtualizerOptions } from '@tanstack/react-virtual';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useRouter, useParams } from 'next/navigation';
import { HotelCard } from './HotelCard';
import { HotelDto } from '@/lib/api/hotels';
import { useSearch } from '@/contexts/SearchContext';
import { RoomOccupancyConfig } from '@/types/general';
import { slugify } from '@/lib/slugify';

interface VirtualHotelListProps {
  hotels: HotelDto[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  isDialogOpen?: boolean;
  scrollKey?: string;
  onScroll?: (scrollTop: number) => void;
  searchId?: string;
  sx?: any;
}

const DESKTOP_ITEM_SIZE = 320;
const MOBILE_ITEM_SIZE = 600;
const OVERSCAN = 5;
const SCROLL_THRESHOLD = 800;

interface ScrollState {
  scrollOffset: number;
  measurementsCache: VirtualizerOptions<HTMLDivElement, Element>['initialMeasurementsCache'];
}

export const VirtualHotelList = memo(function VirtualHotelList({
  hotels,
  onLoadMore,
  hasMore,
  isLoading,
  isDialogOpen,
  scrollKey,
  onScroll,
  searchId,
  sx,
}: VirtualHotelListProps) {
  const scrollElementRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) || 'en';
  const scrollStateRef = useRef<ScrollState>({ scrollOffset: 0, measurementsCache: [] });
  const lastScrollTime = useRef<number>(0);
  const searchContext = useSearch();

  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const itemSize = isMobile ? MOBILE_ITEM_SIZE : DESKTOP_ITEM_SIZE;

  // Helper functions for scroll position persistence
  const getStorageKey = useCallback(() => {
    return scrollKey ? `hotel-list-scroll-${scrollKey}` : null;
  }, [scrollKey]);

  const saveScrollState = useCallback(
    (state: ScrollState) => {
      const key = getStorageKey();
      if (key) {
        try {
          sessionStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
          console.warn('Failed to save scroll state:', error);
        }
      }
    },
    [getStorageKey],
  );

  const getSavedScrollState = useCallback((): ScrollState | null => {
    const key = getStorageKey();
    if (!key) return null;

    try {
      const saved = sessionStorage.getItem(key);
      if (!saved) return null;

      const parsed = JSON.parse(saved);
      return {
        scrollOffset: parsed.scrollOffset || 0,
        measurementsCache: parsed.measurementsCache || [],
      };
    } catch (error) {
      console.warn('Failed to get saved scroll state:', error);
      return null;
    }
  }, [getStorageKey]);

  const clearScrollState = useCallback(() => {
    const key = getStorageKey();
    if (key) {
      try {
        sessionStorage.removeItem(key);
      } catch (error) {
        console.warn('Failed to clear scroll state:', error);
      }
    }
  }, [getStorageKey]);

  // Get initial scroll state from storage
  const initialScrollState = useMemo(() => {
    const saved = getSavedScrollState();
    if (saved) {
      scrollStateRef.current = saved;
      return saved;
    }
    return { scrollOffset: 0, measurementsCache: [] };
  }, [getSavedScrollState]);

  const rowVirtualizer = useVirtualizer({
    count: hotels.length,
    getScrollElement: () => scrollElementRef.current,
    estimateSize: () => itemSize,
    overscan: OVERSCAN,
    initialOffset: initialScrollState.scrollOffset,
    initialMeasurementsCache: initialScrollState.measurementsCache,
    onChange: instance => {
      // Debounce saving scroll state (only save after scrolling stops)
      const now = Date.now();
      lastScrollTime.current = now;

      setTimeout(() => {
        if (lastScrollTime.current === now) {
          const newState: ScrollState = {
            scrollOffset: instance.scrollOffset ?? 0,
            measurementsCache: instance.measurementsCache,
          };
          scrollStateRef.current = newState;

          // Use requestIdleCallback for better Chrome performance
          if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
              saveScrollState(newState);
            });
          } else {
            saveScrollState(newState);
          }
        }
      }, 300); // Increased debounce time for better performance
    },
  });

  const handleHotelClick = useCallback(
    (hotelId: number) => {
      // Save current scroll state before navigating
      saveScrollState(scrollStateRef.current);

      const { getCheckInString, getCheckOutString, occupancy } = searchContext;
      const params = new URLSearchParams();
      const checkIn = getCheckInString();
      const checkOut = getCheckOutString();
      if (checkIn) params.set('checkIn', checkIn);
      if (checkOut) params.set('checkOut', checkOut);

      const serializeOccupancy = (config: RoomOccupancyConfig) =>
        config
          .map(room => {
            const childrenPart = room.children?.length ? room.children.join('.') : '';
            return childrenPart ? `${room.adults}-${childrenPart}` : `${room.adults}`;
          })
          .join('|');

      const guestsParam = serializeOccupancy(occupancy);
      if (guestsParam) params.set('guests', guestsParam);
      if (searchId) params.set('searchId', searchId);

      const hotel = hotels.find(h => h.id === hotelId);
      const slug = slugify(hotel?.name || `${hotelId}`);
      const sluggedId = `${slug}-${hotelId}`;
      if (hotel?.name) {
        params.set('hotelName', hotel.name);
      }

      const query = params.toString();
      const url = query ? `/${locale}/hotels/${sluggedId}?${query}` : `/${locale}/hotels/${sluggedId}`;
      router.push(url);
    },
    [router, saveScrollState, searchId, locale, searchContext, hotels],
  );

  // Reset scroll state when dialog closes
  useEffect(() => {
    if (isDialogOpen === false) {
      clearScrollState();
    }
  }, [isDialogOpen, clearScrollState]);

  // Infinite scroll handler
  useEffect(() => {
    const scrollElement = scrollElementRef.current;
    if (!scrollElement) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollElement;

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
  }, [hasMore, isLoading, onLoadMore, onScroll]);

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
        paddingX: { xs: 0, md: 5 },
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
        ...sx,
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
              transform: `translate3d(0, ${virtualItem.start}px, 0)`,
              willChange: 'transform',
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
