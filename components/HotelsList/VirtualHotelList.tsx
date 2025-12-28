'use client'

import { useRef, useEffect, useLayoutEffect, useCallback, memo, useState, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { useVirtualizer, VirtualizerOptions } from '@tanstack/react-virtual'
import { Loader2 } from 'lucide-react'
import { HotelCard } from './HotelCard'
import { HotelDto } from '@/types/searchResultDto'
import { useRouter } from 'next/navigation'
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
  onHotelClick?: (hotelId: number) => void // Optional custom click handler (e.g., for dialog navigation)
  searchId?: string
  className?: string
  /** Ref to the scroll container element (e.g., dialog content div). If not provided, uses window scroll on mobile or finds parent ScrollArea on desktop. */
  scrollContainerRef?: React.RefObject<HTMLElement | null>
  /** Explicitly use window/document scrolling. Defaults to true on mobile when no scrollContainerRef is provided. */
  useWindowScroll?: boolean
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
  useWindowScroll: useWindowScrollProp,
}: VirtualHotelListProps) {
  const t = useTranslations('virtualHotelList')
  const containerRef = useRef<HTMLDivElement>(null)
  const [scrollElement, setScrollElement] = useState<HTMLElement | null>(null)
  const router = useRouter()
  const scrollStateRef = useRef<ScrollState>({ scrollOffset: 0, measurementsCache: [] })
  const lastScrollTime = useRef<number>(0)

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  )

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Determine if we should use window scrolling
  // Priority: explicit prop > scrollContainerRef > mobile detection
  const shouldUseWindowScroll = useWindowScrollProp ?? (!scrollContainerRef && isMobile)

  // Get the scroll element for the virtualizer
  // Use useLayoutEffect to set scroll element synchronously after DOM updates
  useLayoutEffect(() => {
    if (shouldUseWindowScroll) {
      setScrollElement(document.documentElement)
      return
    }

    if (scrollContainerRef?.current) {
      setScrollElement(scrollContainerRef.current)
    }
    // Re-run when dialog opens to ensure ref is captured
  }, [shouldUseWindowScroll, scrollContainerRef, isDialogOpen])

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
        } catch (error) {
          console.warn('Failed to save scroll state:', error)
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
    } catch (error) {
      console.warn('Failed to get saved scroll state:', error)
      return null
    }
  }, [getStorageKey])

  const clearScrollState = useCallback(() => {
    const key = getStorageKey()
    if (key) {
      try {
        sessionStorage.removeItem(key)
      } catch (error) {
        console.warn('Failed to clear scroll state:', error)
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

  // Calculate scroll margin for document scrolling (offset from top of document)
  const scrollMargin = useMemo(() => {
    if (!shouldUseWindowScroll || !containerRef.current) return 0
    return containerRef.current.getBoundingClientRect().top + window.scrollY
  }, [shouldUseWindowScroll, scrollElement]) // eslint-disable-line react-hooks/exhaustive-deps

  const rowVirtualizer = useVirtualizer({
    count: hotels.length,
    getScrollElement: () => scrollElement,
    estimateSize: () => itemSize,
    overscan: OVERSCAN,
    initialOffset: initialScrollState.scrollOffset,
    initialMeasurementsCache: initialScrollState.measurementsCache,
    scrollMargin,
    onChange: instance => {
      // Debounce saving scroll state (only save after scrolling stops)
      const now = Date.now()
      lastScrollTime.current = now

      setTimeout(() => {
        if (lastScrollTime.current === now) {
          const newState: ScrollState = {
            scrollOffset: instance.scrollOffset ?? 0,
            measurementsCache: instance.measurementsCache,
          }
          scrollStateRef.current = newState

          // Use requestIdleCallback for better Chrome performance
          if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
              saveScrollState(newState)
            })
          } else {
            saveScrollState(newState)
          }
        }
      }, 300) // Increased debounce time for better performance
    },
  })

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

  const handleHotelClick = useCallback(
    (hotelId: number) => {
      // Save current scroll state before navigating
      saveScrollState(scrollStateRef.current)

      // Use custom click handler if provided (e.g., for dialog navigation)
      if (onHotelClick) {
        onHotelClick(hotelId)
      } else {
        // Default behavior: navigate to hotel detail page
        const hotel = hotels.find(h => String(h.id) === String(hotelId))
        const slug = slugify(hotel?.name || `${hotelId}`)
        const sluggedId = `${slug}-${hotelId}`
        const url = searchId
          ? `/hotels/${sluggedId}${buildQuerySuffix(searchId, hotel?.name)}`
          : `./${sluggedId}${buildQuerySuffix(undefined, hotel?.name)}`
        router.push(url)
      }
    },
    [router, saveScrollState, searchId, onHotelClick, buildQuerySuffix, hotels]
  )

  // Reset scroll state when dialog closes
  useEffect(() => {
    if (isDialogOpen === false) {
      clearScrollState()
    }
  }, [isDialogOpen, clearScrollState])

  // Infinite scroll handler
  useEffect(() => {
    if (!scrollElement) return

    const handleScroll = () => {
      let scrollTop: number
      let scrollHeight: number
      let clientHeight: number

      if (shouldUseWindowScroll) {
        // For document scrolling, use window properties
        scrollTop = window.scrollY
        scrollHeight = document.documentElement.scrollHeight
        clientHeight = window.innerHeight
      } else {
        // For element scrolling (dialog, ScrollArea, etc.)
        scrollTop = scrollElement.scrollTop
        scrollHeight = scrollElement.scrollHeight
        clientHeight = scrollElement.clientHeight
      }

      // Notify parent component of scroll position
      onScroll?.(scrollTop)

      // Trigger load more when near bottom
      if (hasMore && !isLoading) {
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight
        if (distanceFromBottom < SCROLL_THRESHOLD) {
          onLoadMore()
        }
      }
    }

    // Use window for document scrolling, element otherwise
    const scrollTarget = shouldUseWindowScroll ? window : scrollElement
    scrollTarget.addEventListener('scroll', handleScroll, { passive: true })
    return () => scrollTarget.removeEventListener('scroll', handleScroll)
  }, [hasMore, isLoading, onLoadMore, onScroll, scrollElement, shouldUseWindowScroll])

  const virtualItems = scrollElement ? rowVirtualizer.getVirtualItems() : []
  const totalSize = scrollElement ? rowVirtualizer.getTotalSize() : hotels.length * itemSize

  if (hotels.length === 0) {
    return null
  }

  // Fallback render while the scroll viewport is not yet bound (prevents blank screen)
  if (!scrollElement) {
    return (
      <div ref={containerRef} className={cn('relative', className)}>
        <div className="relative w-full space-y-4 px-0 pt-8 md:px-5">
          {hotels.map(hotel => (
            <div key={hotel.id}>
              <HotelCard hotel={hotel} onClick={handleHotelClick} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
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
    </div>
  )
})
