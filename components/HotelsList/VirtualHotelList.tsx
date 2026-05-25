'use client'

import { useRef, useEffect, useLayoutEffect, useCallback, memo, useState, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { useVirtualizer, useWindowVirtualizer, VirtualizerOptions } from '@tanstack/react-virtual'
import { Loader2 } from 'lucide-react'
import { HotelCard } from './HotelCard'
import { HotelDto, type HotelIdentifier } from '@/types/searchResultDto'
import { useRouter } from '@/i18n/routing'
import { cn } from '@/lib/utils'
import { useSearch } from '@/contexts/SearchContext'
import { RoomOccupancyConfig } from '@/types/general'
import { slugify } from '@/lib/slugify'

interface VirtualHotelListProps {
  hotels: HotelDto[]
  onLoadMore: () => void
  hasMore: boolean
  isLoading: boolean
  isDialogOpen?: boolean
  scrollKey?: string
  onScroll?: (scrollTop: number) => void
  onHotelClick?: (hotelId: HotelIdentifier) => void
  searchId?: string
  className?: string
  /** Optional: Ref to scroll container for dialog context. If not provided, uses window scroll. */
  scrollContainerRef?: React.RefObject<HTMLElement | null>
}

const DESKTOP_ITEM_SIZE = 320
const MOBILE_ITEM_SIZE = 600
const OVERSCAN = 5
const SCROLL_THRESHOLD = 800

interface ScrollState {
  scrollOffset: number
  measurementsCache: VirtualizerOptions<HTMLDivElement, Element>['initialMeasurementsCache']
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
  scrollContainerRef,
}: VirtualHotelListProps) {
  const t = useTranslations('virtualHotelList')
  const listRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const scrollStateRef = useRef<ScrollState>({ scrollOffset: 0, measurementsCache: [] })
  const lastScrollTime = useRef<number>(0)

  // Track scroll container element (ScrollArea viewport on desktop, explicit ref for dialogs)
  const [containerElement, setContainerElement] = useState<HTMLElement | null>(null)

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  )

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Auto-detect scroll container:
  // 1. If scrollContainerRef is provided (dialogs), use it
  // 2. On desktop, find the nearest ScrollArea viewport
  // 3. On mobile, use window scroll
  useLayoutEffect(() => {
    // Priority 1: Explicit scrollContainerRef (for dialogs)
    if (scrollContainerRef?.current) {
      setContainerElement(scrollContainerRef.current)
      return
    }

    // Priority 2: On desktop, find scroll container
    if (!isMobile && listRef.current) {
      // Look for scroll container by traversing up
      let element: HTMLElement | null = listRef.current
      while (element) {
        // First, check for native scroll container (new approach)
        const scrollContainer = element.querySelector('[data-scroll-container]') as HTMLElement
        if (scrollContainer) {
          setContainerElement(scrollContainer)
          return
        }
        // Check if current element is inside a scroll container
        const parentScrollContainer = element.closest('[data-scroll-container]') as HTMLElement
        if (parentScrollContainer) {
          setContainerElement(parentScrollContainer)
          return
        }

        // Fallback: Look for legacy Radix ScrollArea viewport
        const viewport = element.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement
        if (viewport) {
          setContainerElement(viewport)
          return
        }
        const parentViewport = element.closest('[data-radix-scroll-area-viewport]') as HTMLElement
        if (parentViewport) {
          setContainerElement(parentViewport)
          return
        }

        element = element.parentElement
      }
    }

    // Priority 3: Mobile uses window scroll (containerElement stays null)
    setContainerElement(null)
  }, [scrollContainerRef, isMobile, isDialogOpen])

  // Determine scroll mode
  const useContainerScroll = Boolean(containerElement)

  const itemSize = isMobile ? MOBILE_ITEM_SIZE : DESKTOP_ITEM_SIZE

  // Helper functions for scroll position persistence
  const getStorageKey = useCallback(() => {
    return scrollKey ? `hotel-list-scroll-${scrollKey}` : null
  }, [scrollKey])

  const saveScrollState = useCallback(
    (state: ScrollState) => {
      const key = getStorageKey()
      if (key) {
        try {
          sessionStorage.setItem(key, JSON.stringify(state))
        } catch {
          // Storage may be unavailable (private browsing, quota exceeded)
        }
      }
    },
    [getStorageKey]
  )

  const getSavedScrollState = useCallback((): ScrollState | null => {
    const key = getStorageKey()
    if (!key) return null

    try {
      const saved = sessionStorage.getItem(key)
      if (!saved) return null

      const parsed = JSON.parse(saved)
      return {
        scrollOffset: parsed.scrollOffset || 0,
        measurementsCache: parsed.measurementsCache || [],
      }
    } catch {
      return null
    }
  }, [getStorageKey])

  const clearScrollState = useCallback(() => {
    const key = getStorageKey()
    if (key) {
      try {
        sessionStorage.removeItem(key)
      } catch {
        // Storage may be unavailable
      }
    }
  }, [getStorageKey])

  // Get initial scroll state from storage
  const initialScrollState = useMemo(() => {
    const saved = getSavedScrollState()
    if (saved) {
      scrollStateRef.current = saved
      return saved
    }
    return { scrollOffset: 0, measurementsCache: [] }
  }, [getSavedScrollState])

  // Calculate scroll margin for window scrolling (offset from top of document)
  // Use state + useLayoutEffect to avoid recalculating during render
  const [scrollMargin, setScrollMargin] = useState(0)

  useLayoutEffect(() => {
    if (!useContainerScroll && listRef.current) {
      const rect = listRef.current.getBoundingClientRect()
      const margin = rect.top + window.scrollY
      setScrollMargin(margin)
    } else {
      setScrollMargin(0)
    }
  }, [useContainerScroll]) // Only recalculate when scroll mode changes

  // Create virtualizer change handler
  const handleVirtualizerChange = useCallback(
    (instance: {
      scrollOffset: number | null
      measurementsCache: ScrollState['measurementsCache']
    }) => {
      const now = Date.now()
      lastScrollTime.current = now

      setTimeout(() => {
        if (lastScrollTime.current === now) {
          const newState: ScrollState = {
            scrollOffset: instance.scrollOffset ?? 0,
            measurementsCache: instance.measurementsCache,
          }
          scrollStateRef.current = newState

          if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
              saveScrollState(newState)
            })
          } else {
            saveScrollState(newState)
          }
        }
      }, 300)
    },
    [saveScrollState]
  )

  const getHotelKey = useCallback(
    (index: number) =>
      hotels[index]?.id ?? hotels[index]?.hotelId ?? hotels[index]?.supplierHotelId ?? index,
    [hotels]
  )

  // Use window virtualizer by default (main pages)
  const windowVirtualizer = useWindowVirtualizer({
    count: useContainerScroll ? 0 : hotels.length, // Disable when using container
    estimateSize: () => itemSize,
    getItemKey: getHotelKey,
    overscan: OVERSCAN,
    scrollMargin,
    onChange: handleVirtualizerChange,
    useFlushSync: false,
  })

  // Use container virtualizer for dialogs
  const containerVirtualizer = useVirtualizer({
    count: useContainerScroll ? hotels.length : 0, // Disable when using window
    getScrollElement: () => containerElement,
    estimateSize: () => itemSize,
    getItemKey: getHotelKey,
    overscan: OVERSCAN,
    initialOffset: initialScrollState.scrollOffset,
    initialMeasurementsCache: initialScrollState.measurementsCache,
    onChange: handleVirtualizerChange,
    useFlushSync: false,
  })

  // Pick the active virtualizer
  const rowVirtualizer = useContainerScroll ? containerVirtualizer : windowVirtualizer

  const { getCheckInString, getCheckOutString, occupancy } = useSearch()

  const buildQuerySuffix = useCallback(
    (searchIdParam?: string, hotelName?: string) => {
      const params = new URLSearchParams()

      const checkIn = getCheckInString()
      const checkOut = getCheckOutString()

      if (checkIn) params.set('checkIn', checkIn)
      if (checkOut) params.set('checkOut', checkOut)

      if (hotelName) {
        params.set('hotelName', hotelName)
      }

      const serializeOccupancy = (config: RoomOccupancyConfig) =>
        config
          .map(room => {
            const childrenPart = room.children?.length ? room.children.join('.') : ''
            return childrenPart ? `${room.adults}-${childrenPart}` : `${room.adults}`
          })
          .join('|')

      const guestsParam = serializeOccupancy(occupancy)
      if (guestsParam) params.set('guests', guestsParam)
      if (searchIdParam) params.set('searchId', searchIdParam)

      const qs = params.toString()
      return qs ? `?${qs}` : ''
    },
    [getCheckInString, getCheckOutString, occupancy]
  )

  const buildHotelHref = useCallback(
    (hotel: HotelDto | undefined, fallbackHotelId?: HotelIdentifier) => {
      const resolvedHotelId = fallbackHotelId ?? hotel?.hotelId
      if (!resolvedHotelId) {
        return '#'
      }

      const slug = slugify(hotel?.name || `${resolvedHotelId}`)
      const sluggedId = `${slug}-${resolvedHotelId}`

      return searchId
        ? `/hotels/${sluggedId}${buildQuerySuffix(searchId, hotel?.name)}`
        : `./${sluggedId}${buildQuerySuffix(undefined, hotel?.name)}`
    },
    [searchId, buildQuerySuffix]
  )

  const handleHotelClick = useCallback(
    (hotelId: HotelIdentifier) => {
      saveScrollState(scrollStateRef.current)

      if (onHotelClick) {
        onHotelClick(hotelId)
      } else {
        const hotel = hotels.find(
          h => String(h.hotelId ?? h.id) === String(hotelId) || String(h.id) === String(hotelId)
        )
        const url = buildHotelHref(hotel, hotelId)
        router.push(url)
      }
    },
    [router, saveScrollState, onHotelClick, hotels, buildHotelHref]
  )

  // Reset scroll state when dialog closes
  useEffect(() => {
    if (isDialogOpen === false) {
      clearScrollState()
    }
  }, [isDialogOpen, clearScrollState])

  // Infinite scroll handler - unified for both modes
  useEffect(() => {
    const handleScroll = () => {
      let scrollTop: number
      let scrollHeight: number
      let clientHeight: number

      if (useContainerScroll && containerElement) {
        scrollTop = containerElement.scrollTop
        scrollHeight = containerElement.scrollHeight
        clientHeight = containerElement.clientHeight
      } else {
        scrollTop = window.scrollY
        scrollHeight = document.documentElement.scrollHeight
        clientHeight = window.innerHeight
      }

      onScroll?.(scrollTop)

      if (hasMore && !isLoading) {
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight
        if (distanceFromBottom < SCROLL_THRESHOLD) {
          onLoadMore()
        }
      }
    }

    const scrollTarget = useContainerScroll && containerElement ? containerElement : window
    scrollTarget.addEventListener('scroll', handleScroll, { passive: true })
    return () => scrollTarget.removeEventListener('scroll', handleScroll)
  }, [hasMore, isLoading, onLoadMore, onScroll, useContainerScroll, containerElement])

  // For container scroll, wait for element to be ready
  const isReady = useContainerScroll ? Boolean(containerElement) : true
  const virtualItems = isReady ? rowVirtualizer.getVirtualItems() : []
  const totalSize = isReady ? rowVirtualizer.getTotalSize() : hotels.length * itemSize

  if (hotels.length === 0) {
    return null
  }

  // Fallback render while waiting for container element (prevents blank screen)
  if (useContainerScroll && !containerElement) {
    return (
      <div ref={listRef} className={cn('relative', className)}>
        <div className="relative w-full space-y-4 px-0 pt-8 md:px-5">
          {hotels.slice(0, 5).map(hotel => (
            <div key={hotel.id}>
              <HotelCard
                hotel={hotel}
                onClick={handleHotelClick}
                hotelHref={onHotelClick ? undefined : buildHotelHref(hotel)}
              />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div ref={listRef} className={cn('relative', className)}>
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
              transform: `translate3d(0, ${virtualItem.start - rowVirtualizer.options.scrollMargin + 32}px, 0)`,
              willChange: 'transform',
            }}
          >
            <HotelCard
              hotel={hotels[virtualItem.index]}
              onClick={handleHotelClick}
              hotelHref={onHotelClick ? undefined : buildHotelHref(hotels[virtualItem.index])}
            />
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
    </div>
  )
})
