'use client';

import { useRef, useEffect, useCallback, memo, useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useVirtualizer, VirtualizerOptions } from '@tanstack/react-virtual';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { HotelCard } from './HotelCard';
import { HotelDto } from '@/types/searchResultDto';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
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
  onHotelClick?: (hotelId: number) => void; // Optional custom click handler (e.g., for dialog navigation)
  searchId?: string;
  className?: string;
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
  onHotelClick,
  searchId,
  className,
}: VirtualHotelListProps) {
  const t = useTranslations('virtualHotelList');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const scrollElementRef = useRef<HTMLDivElement | null>(null);
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);
  const router = useRouter();
  const scrollStateRef = useRef<ScrollState>({ scrollOffset: 0, measurementsCache: [] });
  const lastScrollTime = useRef<number>(0);

  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Get the ScrollArea viewport element for the virtualizer
  useEffect(() => {
    const updateViewportRef = () => {
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-slot="scroll-area-viewport"]') as HTMLDivElement;
        if (viewport && scrollElementRef.current !== viewport) {
          scrollElementRef.current = viewport;
          setScrollElement(viewport);
        }
      }
    };

    // Try immediately
    updateViewportRef();

    // Use requestAnimationFrame for next paint
    const rafId = requestAnimationFrame(() => {
      updateViewportRef();
    });

    // Also try after a short delay to ensure ScrollArea has rendered
    const timeoutId = setTimeout(updateViewportRef, 100);

    // Use MutationObserver to watch for viewport changes
    let observer: MutationObserver | null = null;
    if (scrollAreaRef.current) {
      observer = new MutationObserver(updateViewportRef);
      observer.observe(scrollAreaRef.current, { childList: true, subtree: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      if (observer) {
        observer.disconnect();
      }
    };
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
    getScrollElement: () => scrollElement,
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

  const { getCheckInString, getCheckOutString, occupancy } = useSearch();

  const buildQuerySuffix = useCallback(
    (searchIdParam?: string, hotelName?: string) => {
      const params = new URLSearchParams();

      const checkIn = getCheckInString();
      const checkOut = getCheckOutString();

      if (checkIn) params.set('checkIn', checkIn);
      if (checkOut) params.set('checkOut', checkOut);

      if (hotelName) {
        params.set('hotelName', hotelName);
      }

      const serializeOccupancy = (config: RoomOccupancyConfig) =>
        config
          .map(room => {
            const childrenPart = room.children?.length ? room.children.join('.') : '';
            return childrenPart ? `${room.adults}-${childrenPart}` : `${room.adults}`;
          })
          .join('|');

      const guestsParam = serializeOccupancy(occupancy);
      if (guestsParam) params.set('guests', guestsParam);
      if (searchIdParam) params.set('searchId', searchIdParam);

      const qs = params.toString();
      return qs ? `?${qs}` : '';
    },
    [getCheckInString, getCheckOutString, occupancy],
  );

  const handleHotelClick = useCallback(
    (hotelId: number) => {
      // Save current scroll state before navigating
      saveScrollState(scrollStateRef.current);

      // Use custom click handler if provided (e.g., for dialog navigation)
      if (onHotelClick) {
        onHotelClick(hotelId);
      } else {
        // Default behavior: navigate to hotel detail page
        const hotel = hotels.find(h => String(h.id) === String(hotelId));
        const slug = slugify(hotel?.name || `${hotelId}`);
        const sluggedId = `${slug}-${hotelId}`;
        const url = searchId
          ? `/hotels/${sluggedId}${buildQuerySuffix(searchId, hotel?.name)}`
          : `./${sluggedId}${buildQuerySuffix(undefined, hotel?.name)}`;
        router.push(url);
      }
    },
    [router, saveScrollState, searchId, onHotelClick, buildQuerySuffix, hotels],
  );

  // Reset scroll state when dialog closes
  useEffect(() => {
    if (isDialogOpen === false) {
      clearScrollState();
    }
  }, [isDialogOpen, clearScrollState]);

  // Infinite scroll handler
  useEffect(() => {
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
  }, [hasMore, isLoading, onLoadMore, onScroll, scrollElement]);

  const virtualItems = scrollElement ? rowVirtualizer.getVirtualItems() : [];
  const totalSize = scrollElement ? rowVirtualizer.getTotalSize() : hotels.length * itemSize;

  if (hotels.length === 0) {
    return null;
  }

  // Fallback render while the scroll viewport is not yet bound (prevents blank screen)
  if (!scrollElement) {
    return (
      <div ref={scrollAreaRef} className={cn('relative h-full', className)}>
        <ScrollArea className="h-full">
          <div className="relative w-full space-y-4 px-0 pt-8 md:px-5">
            {hotels.map(hotel => (
              <div key={hotel.id}>
                <HotelCard hotel={hotel} onClick={handleHotelClick} />
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    );
  }

  return (
    <div ref={scrollAreaRef} className={cn('relative h-full', className)}>
      <ScrollArea className="h-full">
        <div
          className="relative w-full px-0 pt-8 md:px-5"
          style={{
            height: `${totalSize + 32}px`,
          }}
        >
          {virtualItems.map(virtualItem => (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              ref={rowVirtualizer.measureElement}
              className="absolute top-0 left-0 w-full"
              style={{
                transform: `translate3d(0, ${virtualItem.start + 32}px, 0)`,
                willChange: 'transform',
              }}
            >
              <HotelCard hotel={hotels[virtualItem.index]} onClick={handleHotelClick} />
            </div>
          ))}

          {isLoading && (
            <div
              className="bg-background absolute right-0 left-0 flex items-center justify-center gap-2 py-3"
              style={{
                top: `${totalSize + 32}px`,
              }}
            >
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
              <p className="text-muted-foreground text-sm">{t('loadingMore')}</p>
            </div>
          )}

          {!hasMore && hotels.length > 0 && (
            <div
              className="absolute right-0 left-0 flex items-center justify-center py-3"
              style={{
                top: `${totalSize + 32}px`,
              }}
            >
              <p className="text-muted-foreground text-sm">{t('allLoaded')}</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
});
