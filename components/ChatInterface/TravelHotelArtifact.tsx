'use client'

import React from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { useVirtualizer } from '@tanstack/react-virtual'
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { getSearchPage, startHotelsSearch, waitForSearchCompletion } from '@/lib/api/hotels'
import { formatCurrency } from '@/lib/currency/display'
import { cn } from '@/lib/utils'
import { formatDate, parseDate } from '@/lib/search/dates'
import {
  buildExternalStaysUrl,
  getExternalStaysRedirectPath,
} from '@/lib/search/external-stays-url'
import { useLiteApiSso } from '@/hooks/useLiteApiSso'
import { useIsMobile } from '@/hooks/use-mobile'
import { getDirection } from '@/i18n/shared'
import type { HotelDto } from '@/types/searchResultDto'
import type { ChatSearchRequest } from '@/lib/api/hotels'
import type {
  SearchResultDto,
  TravelArtifactHotelSearch,
  TravelArtifactMessageContent,
} from '@/types/searchResultDto'
import { useSavedItems } from '@/contexts/SavedItemsContext'
import { buildStayCanonicalKey } from '@/lib/saved/items'
import {
  CHAT_ARTIFACT_PAGE_SIZE,
  artifactToResult,
  buildCriteria,
  buildFilterChips,
  buildFilters,
  buildOptimisticSavedStaySnapshot,
  coordinatesToPlaceId,
  getDateRangeSummary,
  getGuestCounts,
  getHotelImage,
  getNights,
  getReviewCount,
  getReviewLabelKey,
  getScore,
  hasNoRates,
  isPastDate,
  isValidCoordinate,
  normalizeHotel,
  readErrorCode,
  readOptionalBoolean,
  readOptionalString,
  readRefetchBody,
  type EditableCriteria,
} from './travel-artifact/model'

const DatePickerContent = dynamic(
  () => import('@/components/HotelSearchBox/DatePickerContent').then(mod => mod.DatePickerContent),
  {
    ssr: false,
    loading: () => <div className="h-[360px]" />,
  }
)

const OccupancyPickerContent = dynamic(
  () =>
    import('@/components/HotelSearchBox/OccupancyPickerContent').then(
      mod => mod.OccupancyPickerContent
    ),
  {
    ssr: false,
    loading: () => <div className="h-[240px]" />,
  }
)

const PAGE_ERROR_COOLDOWN_MS = 5000
const CARD_GAP_PX = 12
const MOBILE_CARD_WIDTH_PX = 312
const TABLET_CARD_WIDTH_PX = 340
const DESKTOP_CARD_WIDTH_PX = 340
const HOTEL_CARD_HEIGHT_PX = 352
const VIRTUAL_OVERSCAN = 3
const END_REACHED_THRESHOLD_PX = 420

function ArtifactHotelCard({
  hotel,
  locale,
  direction,
  staySummary,
  t,
  onOpen,
  saved,
  savePending,
  onToggleSave,
  savedEnabled,
}: {
  hotel: HotelDto
  locale: string
  direction: 'ltr' | 'rtl'
  staySummary: string
  t: (key: string, values?: Record<string, string | number | Date>) => string
  onOpen: (hotel: HotelDto) => void
  saved: boolean; savePending: boolean
  onToggleSave: (hotel: HotelDto) => void; savedEnabled: boolean
}) {
  const numberFormatter = React.useMemo(() => new Intl.NumberFormat(locale), [locale])
  const scoreFormatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      }),
    [locale]
  )
  const image = getHotelImage(hotel)
  const formattedPrice = hotel.minRate
    ? formatCurrency(hotel.minRate.amount, hotel.minRate.currency, locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })
    : null
  const score = getScore(hotel)
  const reviewCount = getReviewCount(hotel)
  const roomLabel = hotel.rooms?.[0]?.name
  const boardLabel = hotel.rooms?.[0]?.board?.name ?? hotel.rooms?.[0]?.board?.code
  const noRates = hasNoRates(hotel)
  const isBestMatch = hotel.nameMatch?.isBestMatch === true

  return (
    <div
      dir={direction}
      className={cn(
        'bg-card border-border group relative flex h-full w-full overflow-hidden rounded-lg border text-start shadow-xs transition-shadow',
        'shadow-none',
        'flex-col',
        isBestMatch && 'border-primary/60 ring-primary/35 shadow-sm ring-2'
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(hotel)}
        className="focus-visible:ring-ring absolute inset-0 z-10 cursor-pointer rounded-lg focus-visible:ring-2 focus-visible:outline-none"
        aria-label={hotel.name?.trim() || hotel.hotelId}
      />
      {savedEnabled ? (
        <button
          type="button"
          className={cn(
            'border-border bg-background/95 text-foreground hover:bg-background focus-visible:ring-ring absolute end-3 top-3 z-20 flex size-9 cursor-pointer items-center justify-center rounded-full border shadow-sm focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed',
            saved && 'bg-primary text-primary-foreground border-primary hover:bg-primary/90'
          )}
          onClick={() => onToggleSave(hotel)}
          disabled={savePending}
          aria-label={
            saved
              ? t('saved.remove', { name: hotel.name ?? hotel.hotelId })
              : t('saved.add', { name: hotel.name ?? hotel.hotelId })
          }
          aria-pressed={saved}
        >
          {savePending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Bookmark className={cn('size-4', saved && 'fill-current')} />
          )}
        </button>
      ) : null}
      <div className="bg-muted relative aspect-[1.8] w-full shrink-0 overflow-hidden">
        {isBestMatch && (
          <span className="bg-primary text-primary-foreground absolute start-3 top-3 z-10 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm">
            {t('bestMatch')}
          </span>
        )}
        {image ? (
          <Image
            src={image}
            alt={hotel.name ?? 'Hotel'}
            fill
            sizes="340px"
            unoptimized
            className="h-full w-full object-cover transition-transform duration-300"
          />
        ) : (
          <div className="text-muted-foreground flex h-full w-full items-center justify-center text-sm">
            {t('noImage')}
          </div>
        )}
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col px-4 py-3">
        <div className="mb-2 flex h-4 items-center gap-1 text-orange-500" aria-hidden>
          {Array.from({ length: Math.max(0, Math.round(hotel.starRating ?? 0)) }).map(
            (_, index) => (
              <Star key={index} className="h-3.5 w-3.5 fill-current" />
            )
          )}
        </div>

        <h4 className="text-foreground truncate text-base leading-snug font-semibold">
          {hotel.name?.trim() || hotel.hotelId}
        </h4>

        {(hotel.address || hotel.city) && (
          <p className="text-muted-foreground mt-2 flex min-w-0 items-center gap-1.5 text-sm">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{hotel.address ?? hotel.city}</span>
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="flex min-w-0 items-center gap-2">
            {score !== null && (
              <span
                className={cn(
                  'flex h-8 w-8 min-w-8 items-center justify-center rounded-xl rounded-tl-[4px] bg-emerald-500 px-1 text-xs font-bold text-white'
                )}
              >
                {scoreFormatter.format(score)}
              </span>
            )}
            <div className="min-w-0">
              {score !== null && (
                <p className="text-foreground text-sm leading-tight font-semibold">
                  {t(getReviewLabelKey(score))}
                </p>
              )}
              <p className="text-muted-foreground max-w-[120px] truncate text-xs">
                {reviewCount
                  ? t('reviews', { count: numberFormatter.format(reviewCount) })
                  : (boardLabel ?? roomLabel ?? t('availableRooms'))}
              </p>
            </div>
          </div>

          <div className="min-w-0 shrink-0 text-end">
            {noRates ? (
              <div className="ms-auto flex max-w-[150px] items-start justify-end gap-1.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-end text-[11px] leading-snug font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2">{t('noRates')}</span>
              </div>
            ) : (
              <>
                <p className="text-foreground text-xl font-bold tabular-nums">
                  {formattedPrice ?? t('priceUnavailable')}
                </p>
                <p className="text-muted-foreground text-xs whitespace-nowrap">{staySummary}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ArtifactHotelCarousel({
  hotels,
  locale,
  direction,
  staySummary,
  isRtl,
  t,
  onOpen,
  hasMore,
  loadingMore,
  onEndReached,
  isSaved,
  isSavePending,
  onToggleSave,
  savedEnabled,
}: {
  hotels: HotelDto[]
  locale: string
  direction: 'ltr' | 'rtl'
  staySummary: string
  isRtl: boolean
  t: (key: string, values?: Record<string, string | number | Date>) => string
  onOpen: (hotel: HotelDto) => void
  hasMore: boolean; loadingMore: boolean
  onEndReached: () => void
  isSaved: (hotel: HotelDto) => boolean
  isSavePending: (hotel: HotelDto) => boolean
  onToggleSave: (hotel: HotelDto) => void; savedEnabled: boolean
}) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const [cardWidth, setCardWidth] = React.useState(MOBILE_CARD_WIDTH_PX)
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  const getHotelKey = React.useCallback(
    (index: number) =>
      hotels[index]?.id ?? hotels[index]?.hotelId ?? hotels[index]?.supplierHotelId ?? index,
    [hotels]
  )

  React.useEffect(() => {
    const updateCardWidth = () => {
      const width = window.innerWidth
      if (width >= 768) {
        setCardWidth(DESKTOP_CARD_WIDTH_PX)
      } else if (width >= 640) {
        setCardWidth(TABLET_CARD_WIDTH_PX)
      } else {
        setCardWidth(MOBILE_CARD_WIDTH_PX)
      }
    }

    updateCardWidth()
    window.addEventListener('resize', updateCardWidth)
    return () => window.removeEventListener('resize', updateCardWidth)
  }, [])

  const virtualizer = useVirtualizer({
    count: hotels.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => cardWidth,
    getItemKey: getHotelKey,
    horizontal: true,
    gap: CARD_GAP_PX,
    overscan: VIRTUAL_OVERSCAN,
    useFlushSync: false,
  })

  const virtualItems = virtualizer.getVirtualItems()
  const totalWidth = virtualizer.getTotalSize()

  const updateScrollControls = React.useCallback(() => {
    const element = scrollRef.current
    if (!element) return

    setCanScrollPrev(element.scrollLeft > 1)
    setCanScrollNext(element.scrollLeft + element.clientWidth < element.scrollWidth - 1)
  }, [])

  const handleScroll = React.useCallback(() => {
    const element = scrollRef.current
    if (!element) return

    const distanceFromEnd = element.scrollWidth - element.scrollLeft - element.clientWidth
    const hasMovedFromStart = element.scrollLeft > 1
    updateScrollControls()

    if (
      hasMovedFromStart &&
      hasMore &&
      !loadingMore &&
      distanceFromEnd < END_REACHED_THRESHOLD_PX
    ) {
      onEndReached()
    }
  }, [hasMore, loadingMore, onEndReached, updateScrollControls])

  React.useEffect(() => {
    const element = scrollRef.current
    if (!element) return

    updateScrollControls()
    element.addEventListener('scroll', handleScroll, { passive: true })
    return () => element.removeEventListener('scroll', handleScroll)
  }, [handleScroll, updateScrollControls])

  React.useEffect(() => {
    virtualizer.measure()
    updateScrollControls()
  }, [cardWidth, hotels.length, updateScrollControls, virtualizer])

  const scrollByCards = React.useCallback(
    (direction: -1 | 1) => {
      const element = scrollRef.current
      if (!element) return

      element.scrollBy({
        left: direction * (cardWidth + CARD_GAP_PX),
        behavior: 'smooth',
      })
    },
    [cardWidth]
  )

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        dir="ltr"
        className="scrollbar-none overflow-x-auto px-3 py-3"
        style={{ scrollbarWidth: 'none' }}
      >
        <div className="relative" style={{ width: totalWidth, height: HOTEL_CARD_HEIGHT_PX }}>
          {virtualItems.map(virtualItem => {
            const hotel = hotels[virtualItem.index]
            if (!hotel) return null

            return (
              <div
                key={virtualItem.key}
                className="absolute top-0 h-full"
                style={{
                  width: virtualItem.size,
                  transform: `translateX(${virtualItem.start}px)`,
                }}
              >
                <ArtifactHotelCard
                  hotel={hotel}
                  locale={locale}
                  direction={direction}
                  staySummary={staySummary}
                  t={t}
                  onOpen={onOpen}
                  saved={isSaved(hotel)}
                  savePending={isSavePending(hotel)}
                  onToggleSave={onToggleSave}
                  savedEnabled={savedEnabled}
                />
              </div>
            )
          })}
        </div>
      </div>

      {loadingMore && (
        <div
          className={cn(
            'from-card pointer-events-none absolute inset-y-0 flex w-16 items-center justify-center to-transparent',
            isRtl ? 'left-0 bg-linear-to-r' : 'right-0 bg-linear-to-l'
          )}
        >
          <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
        </div>
      )}

      <div className="pointer-events-none absolute inset-y-0 start-0 hidden items-center md:flex">
        <Button
          type="button"
          size="icon"
          variant="secondary"
          onClick={() => scrollByCards(-1)}
          disabled={!canScrollPrev}
          className="pointer-events-auto ms-2 h-9 w-9 rounded-full shadow-md"
          aria-label={t('previousHotel')}
        >
          {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
      <div className="pointer-events-none absolute inset-y-0 end-0 hidden items-center md:flex">
        <Button
          type="button"
          size="icon"
          variant="secondary"
          onClick={() => scrollByCards(1)}
          disabled={!canScrollNext}
          className="pointer-events-auto me-2 h-9 w-9 rounded-full shadow-md"
          aria-label={t('nextHotel')}
        >
          {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}

function FullScreenPickerDialog({
  open,
  title,
  children,
  onOpenChange,
}: {
  open: boolean
  title: string
  children: React.ReactNode
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="fixed inset-0 top-0 left-0 z-50 flex h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 p-0 shadow-none sm:max-w-none"
      >
        <div className="border-border/70 flex h-14 shrink-0 items-center justify-between border-b px-4">
          <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={() => onOpenChange(false)}
            aria-label={title}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </DialogContent>
    </Dialog>
  )
}

const ControlButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    icon: React.ReactNode
    label: string
    muted?: boolean
  }
>(function ControlButton({ icon, label, muted, className, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      className={cn(
        'border-border focus-visible:ring-ring flex h-10 min-w-0 items-center gap-2 rounded-xl border px-3 text-start shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none',
        muted ? 'bg-muted/60 hover:bg-muted/80' : 'bg-background hover:bg-muted/30',
        className
      )}
    >
      {icon}
      <span className="text-foreground truncate text-sm font-medium">{label}</span>
    </button>
  )
})

interface TravelHotelArtifactProps {
  messageId: string
  content: TravelArtifactMessageContent<TravelArtifactHotelSearch>
}

export const TravelHotelArtifact = React.memo(function TravelHotelArtifact({
  content,
}: TravelHotelArtifactProps) {
  const locale = useLocale()
  const t = useTranslations('chat.travelArtifact')
  const direction = getDirection(locale)
  const isRtl = direction === 'rtl'
  const isMobile = useIsMobile()
  const { loading: liteApiSsoLoading, startLiteApiSso } = useLiteApiSso()
  const savedItems = useSavedItems()
  const initialArtifact = content.artifact
  const [artifact, setArtifact] = React.useState(initialArtifact)
  const [criteria, setCriteria] = React.useState(() => buildCriteria(initialArtifact))
  const [result, setResult] = React.useState(() => artifactToResult(initialArtifact))
  const [loadingPage, setLoadingPage] = React.useState(false)
  const [refetching, setRefetching] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [mobilePicker, setMobilePicker] = React.useState<'dates' | 'guests' | null>(null)
  const loadingPageRef = React.useRef(false)
  const refetchingRef = React.useRef(false)
  const inFlightPageRef = React.useRef<number | null>(null)
  const pageRequestBlockedUntilRef = React.useRef(0)
  const resultsExpiredRef = React.useRef(initialArtifact.status === 'expired')

  React.useEffect(() => {
    loadingPageRef.current = loadingPage
  }, [loadingPage])

  React.useEffect(() => {
    refetchingRef.current = refetching
  }, [refetching])

  React.useEffect(() => {
    const nextResult = artifactToResult(initialArtifact)
    resultsExpiredRef.current = initialArtifact.status === 'expired'
    pageRequestBlockedUntilRef.current = 0
    inFlightPageRef.current = null
    setArtifact(initialArtifact)
    setCriteria(buildCriteria(initialArtifact))
    setResult(nextResult)
  }, [initialArtifact])

  const hasMore =
    artifact.status !== 'expired' && result.pagination.page < result.pagination.totalPages
  const displayedHotels = result.hotels.slice(0, result.pagination.page * CHAT_ARTIFACT_PAGE_SIZE)
  const filterChips = React.useMemo(() => buildFilterChips(criteria, t), [criteria, t])
  const dateRangeSummary = React.useMemo(
    () => getDateRangeSummary(criteria.checkIn, criteria.checkOut, locale) || t('selectDates'),
    [criteria.checkIn, criteria.checkOut, locale, t]
  )
  const guestCounts = React.useMemo(() => getGuestCounts(criteria.guests), [criteria.guests])
  const guestSummary = React.useMemo(
    () => t('occupancySummary', { rooms: guestCounts.rooms, guests: guestCounts.guests }),
    [guestCounts.guests, guestCounts.rooms, t]
  )
  const mobileGuestSummary = React.useMemo(
    () => t('guestCount', { count: guestCounts.guests }),
    [guestCounts.guests, t]
  )
  const staySummary = React.useMemo(
    () =>
      t('staySummary', {
        rooms: guestCounts.rooms,
        nights: getNights(criteria.checkIn, criteria.checkOut),
      }),
    [criteria.checkIn, criteria.checkOut, guestCounts.rooms, t]
  )

  const patchCriteria = <K extends keyof EditableCriteria>(key: K, value: EditableCriteria[K]) => {
    setCriteria(prev => ({ ...prev, [key]: value }))
    setError(null)
  }

  const clearFilter = (key: keyof EditableCriteria) => {
    if (key === 'guests') return
    setCriteria(prev => ({
      ...prev,
      [key]: key === 'freeCancellation' ? false : '',
    }))
    setError(null)
  }

  const loadPage = React.useCallback(
    async (page: number) => {
      if (resultsExpiredRef.current || artifact.status === 'expired') return
      if (loadingPageRef.current || refetchingRef.current) return
      if (inFlightPageRef.current === page) return
      if (Date.now() < pageRequestBlockedUntilRef.current) return

      inFlightPageRef.current = page
      loadingPageRef.current = true
      setLoadingPage(true)
      setError(null)

      try {
        const pageResult = await getSearchPage(
          result.searchId,
          page,
          CHAT_ARTIFACT_PAGE_SIZE,
          buildFilters(criteria)
        )
        const normalized: SearchResultDto = {
          ...pageResult,
          hotels: pageResult.hotels.map(normalizeHotel),
        }
        resultsExpiredRef.current = false
        pageRequestBlockedUntilRef.current = 0
        setResult(prev => ({
          ...normalized,
          hotels: page === 1 ? normalized.hotels : [...prev.hotels, ...normalized.hotels],
        }))
        setArtifact(prev => ({
          ...prev,
          status: 'fresh',
          id: normalized.searchId,
          results: {
            total: normalized.total,
            page: normalized.pagination.page,
            pageSize: normalized.pagination.pageSize,
            totalPages: normalized.pagination.totalPages,
            hotels: normalized.hotels,
            nameMatch: normalized.nameMatch,
          },
        }))
      } catch (loadError) {
        if (readErrorCode(loadError) === 'results_expired') {
          resultsExpiredRef.current = true
          pageRequestBlockedUntilRef.current = Number.POSITIVE_INFINITY
          setArtifact(prev => ({ ...prev, status: 'expired' }))
          setError(t('errors.resultsExpired'))
        } else {
          pageRequestBlockedUntilRef.current = Date.now() + PAGE_ERROR_COOLDOWN_MS
          setError(loadError instanceof Error ? loadError.message : t('errors.loadHotels'))
        }
      } finally {
        inFlightPageRef.current = null
        loadingPageRef.current = false
        setLoadingPage(false)
      }
    },
    [artifact.status, criteria, result.searchId, t]
  )

  const refetch = async () => {
    if (refetching) return
    if (isPastDate(criteria.checkIn)) {
      setError(t('errors.checkInPast'))
      return
    }

    setRefetching(true)
    refetchingRef.current = true
    resultsExpiredRef.current = false
    pageRequestBlockedUntilRef.current = 0
    inFlightPageRef.current = null
    setError(null)

    try {
      const coordinates = artifact.criteria.destination?.coordinates
      const guests = criteria.guests.length ? criteria.guests : [{ adults: 2, children: [] }]
      const refetchBody = readRefetchBody(artifact)
      const request: ChatSearchRequest = {
        ...refetchBody,
        destination: criteria.destination,
        cityName: criteria.destination,
        checkIn: criteria.checkIn,
        checkOut: criteria.checkOut,
        guests,
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
        radius: artifact.criteria.radius,
        currency: artifact.criteria.currency ?? readOptionalString(refetchBody.currency),
        hotelName: artifact.criteria.hotelName ?? readOptionalString(refetchBody.hotelName),
        includeUnavailable:
          artifact.criteria.includeUnavailable ??
          readOptionalBoolean(refetchBody.includeUnavailable),
      }

      const startResult = await startHotelsSearch(request, artifact.criteria.locale)
      await waitForSearchCompletion(startResult.searchId)
      const nextResult = await getSearchPage(
        startResult.searchId,
        1,
        CHAT_ARTIFACT_PAGE_SIZE,
        buildFilters(criteria),
        artifact.criteria.locale
      )
      const normalized: SearchResultDto = {
        ...nextResult,
        effectiveCurrency: nextResult.effectiveCurrency ?? startResult.effectiveCurrency,
        currencySource: nextResult.currencySource ?? startResult.currencySource,
        hotels: nextResult.hotels.map(normalizeHotel),
      }

      setResult(normalized)
      setArtifact(prev => ({
        ...prev,
        id: normalized.searchId,
        status: 'fresh',
        createdAt: new Date().toISOString(),
        expiresAt: startResult.expiresAt,
        criteria: {
          ...prev.criteria,
          destination: {
            ...prev.criteria.destination,
            query: criteria.destination,
            name: criteria.destination,
          },
          checkIn: criteria.checkIn,
          checkOut: criteria.checkOut,
          guests,
          filters: buildFilters(criteria),
        },
        results: {
          total: normalized.total,
          page: normalized.pagination.page,
          pageSize: normalized.pagination.pageSize,
          totalPages: normalized.pagination.totalPages,
          hotels: normalized.hotels,
          nameMatch: normalized.nameMatch,
        },
      }))
    } catch (refetchError) {
      setError(refetchError instanceof Error ? refetchError.message : t('errors.refetchHotels'))
    } finally {
      refetchingRef.current = false
      setRefetching(false)
    }
  }

  const getDestinationName = React.useCallback(
    () =>
      criteria.destination ||
      artifact.criteria.destination?.name ||
      artifact.criteria.destination?.query ||
      artifact.title ||
      '',
    [
      artifact.criteria.destination?.name,
      artifact.criteria.destination?.query,
      artifact.title,
      criteria.destination,
    ]
  )

  const buildStaysUrl = React.useCallback(
    (hotel?: HotelDto) => {
      const destinationCoordinates = artifact.criteria.destination?.coordinates
      const fallbackHotel = hotel ?? result.hotels[0]
      const coordinates = isValidCoordinate(destinationCoordinates)
        ? destinationCoordinates
        : fallbackHotel && isValidCoordinate(fallbackHotel.location)
          ? fallbackHotel.location
          : undefined

      if (!coordinates) {
        setError(t('errors.missingCoordinates'))
        return null
      }

      return buildExternalStaysUrl({
        target: {
          placeId: coordinatesToPlaceId(coordinates),
          name: getDestinationName(),
        },
        checkIn: criteria.checkIn,
        checkOut: criteria.checkOut,
        occupancy: criteria.guests.length ? criteria.guests : [{ adults: 2, children: [] }],
        language: locale,
        currency: artifact.criteria.currency || 'EUR',
        hotelId: hotel?.hotelId,
      })
    },
    [
      artifact.criteria.currency,
      artifact.criteria.destination?.coordinates,
      criteria.checkIn,
      criteria.checkOut,
      criteria.guests,
      getDestinationName,
      locale,
      result.hotels,
      t,
    ]
  )

  const openStaysUrl = React.useCallback(
    (hotel?: HotelDto) => {
      if (liteApiSsoLoading) return

      const url = buildStaysUrl(hotel)
      if (!url) return

      setError(null)
      void startLiteApiSso(getExternalStaysRedirectPath(url), {
        fallbackUrl: url,
        fallbackMode: 'newTab',
      })
    },
    [buildStaysUrl, liteApiSsoLoading, startLiteApiSso]
  )

  const hotelKeys = React.useMemo(() => result.hotels.map(hotel =>
    buildStayCanonicalKey(hotel.supplierCode, hotel.supplierHotelId)), [result.hotels])

  React.useEffect(() => { void savedItems.hydrateKeys(hotelKeys) }, [hotelKeys, savedItems])
  const isHotelSaved = React.useCallback(
    (hotel: HotelDto) => Boolean(savedItems.findSavedItem(
      buildStayCanonicalKey(hotel.supplierCode, hotel.supplierHotelId)
    )),
    [savedItems]
  )
  const isHotelSavePending = React.useCallback(
    (hotel: HotelDto) => savedItems.isPending(
      buildStayCanonicalKey(hotel.supplierCode, hotel.supplierHotelId)
    ),
    [savedItems]
  )
  const toggleHotelSaved = React.useCallback(
    async (hotel: HotelDto) => {
      try {
        setError(null)
        await savedItems.toggleSaved({
          source: { kind: 'chat_artifact', artifactId: initialArtifact.id,
            searchId: artifact.id },
          item: { kind: 'stay', hotelId: hotel.hotelId,
            supplierCode: hotel.supplierCode, supplierHotelId: hotel.supplierHotelId },
          optimisticSnapshot: buildOptimisticSavedStaySnapshot(hotel),
        })
      } catch (saveError) {
        const key = readErrorCode(saveError) === 'SAVED_SOURCE_EXPIRED'
          ? 'errors.savedExpired' : 'errors.savedUpdate'
        setError(t(key))
      }
    },
    [artifact.id, initialArtifact.id, savedItems, t]
  )

  const renderDatePicker = () => (
    <DatePickerContent
      checkIn={parseDate(criteria.checkIn)}
      checkOut={parseDate(criteria.checkOut)}
      onDatesChange={(checkIn, checkOut) => {
        patchCriteria('checkIn', formatDate(checkIn))
        patchCriteria('checkOut', formatDate(checkOut))
        if (isMobile && checkIn && checkOut) {
          setMobilePicker(null)
        }
      }}
      showTabs
      enableTouchGestures
      compact
    />
  )

  const renderGuestsPicker = (variant: 'mobile' | 'desktop') => (
    <OccupancyPickerContent
      occupancy={criteria.guests}
      onOccupancyChange={guests => patchCriteria('guests', guests)}
      maxRooms={5}
      maxGuestsPerRoom={10}
      maxChildAge={17}
      variant={variant}
    />
  )

  const loadNextPage = React.useCallback(() => {
    if (resultsExpiredRef.current || artifact.status === 'expired') return
    if (!hasMore || loadingPageRef.current || refetchingRef.current) return
    void loadPage(result.pagination.page + 1)
  }, [artifact.status, hasMore, loadPage, result.pagination.page])

  return (
    <div className="my-2 w-full overflow-hidden" dir={direction}>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-foreground truncate text-base font-semibold">
              {content.text ?? artifact.title ?? criteria.destination}
            </h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => openStaysUrl()}
            disabled={liteApiSsoLoading}
            className="text-primary hover:text-primary h-8 shrink-0 gap-1 px-2"
          >
            {liteApiSsoLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {t('viewAll')}
                <ArrowRight className={cn('h-4 w-4', isRtl && 'rotate-180')} />
              </>
            )}
          </Button>
        </div>

        {isMobile ? (
          <div className="border-border bg-background flex h-11 items-center overflow-hidden rounded-full border">
            <button
              type="button"
              className="focus-visible:ring-ring flex min-w-0 flex-[1.2] items-center gap-1.5 px-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-inset"
              onClick={() => setMobilePicker('dates')}
            >
              <Calendar className="text-icon-muted size-4.5 shrink-0" />
              <span className="text-foreground truncate text-[13px] leading-none font-medium">
                {dateRangeSummary}
              </span>
            </button>

            <div className="bg-border h-7 w-px shrink-0" />

            <button
              type="button"
              className="focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-1.5 px-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-inset"
              onClick={() => setMobilePicker('guests')}
            >
              <Users className="text-icon-muted size-4.5 shrink-0" />
              <span className="text-foreground truncate text-[13px] leading-none font-medium">
                {mobileGuestSummary}
              </span>
            </button>

            <button
              type="button"
              className="bg-primary text-primary-foreground focus-visible:ring-ring me-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              onClick={() => void refetch()}
              disabled={refetching}
              aria-label={t('changeSearch')}
            >
              {refetching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-[minmax(220px,1fr)_minmax(220px,1fr)_auto] gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <ControlButton
                  icon={<Calendar className="text-icon-muted h-4 w-4 shrink-0" />}
                  label={dateRangeSummary}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={8}
                className="w-[min(720px,calc(100vw-24px))] rounded-3xl p-2"
                onCloseAutoFocus={event => event.preventDefault()}
              >
                {renderDatePicker()}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <ControlButton
                  icon={<Users className="text-icon-muted h-4 w-4 shrink-0" />}
                  label={guestSummary}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={8}
                className="w-[min(420px,calc(100vw-24px))] rounded-3xl p-4"
                onCloseAutoFocus={event => event.preventDefault()}
              >
                {renderGuestsPicker('desktop')}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              className="h-10 rounded-full px-6 font-semibold"
              onClick={() => void refetch()}
              disabled={refetching}
            >
              {refetching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              {t('changeSearch')}
            </Button>
          </div>
        )}

        {isMobile && (
          <>
            <FullScreenPickerDialog
              open={mobilePicker === 'dates'}
              title={t('dates')}
              onOpenChange={open => setMobilePicker(open ? 'dates' : null)}
            >
              {renderDatePicker()}
            </FullScreenPickerDialog>
            <FullScreenPickerDialog
              open={mobilePicker === 'guests'}
              title={t('guests')}
              onOpenChange={open => setMobilePicker(open ? 'guests' : null)}
            >
              <div className="p-4">{renderGuestsPicker('mobile')}</div>
            </FullScreenPickerDialog>
          </>
        )}

        {filterChips.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {filterChips.map(chip => (
              <button
                key={chip.key}
                type="button"
                onClick={() => clearFilter(chip.key)}
                className="bg-muted text-muted-foreground hover:bg-muted/80 inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-medium transition-colors"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        {artifact.status === 'requires_user_update' && !error && (
          <p className="text-muted-foreground text-sm" aria-live="polite">
            {t('requiresUpdate')}
          </p>
        )}

        {error && (
          <p className="text-destructive text-sm" aria-live="polite">
            {error}
          </p>
        )}
      </div>

      {displayedHotels.length > 0 ? (
        <ArtifactHotelCarousel
          hotels={displayedHotels}
          locale={locale}
          direction={direction}
          staySummary={staySummary}
          isRtl={isRtl}
          t={t}
          onOpen={openStaysUrl}
          hasMore={hasMore}
          loadingMore={loadingPage}
          onEndReached={loadNextPage}
          savedEnabled={savedItems.enabled}
          isSaved={isHotelSaved}
          isSavePending={isHotelSavePending}
          onToggleSave={hotel => void toggleHotelSaved(hotel)}
        />
      ) : (
        <div className="px-4 pb-4">
          <div className="border-border bg-muted/25 rounded-2xl border p-5 text-sm">
            <p className="text-foreground font-semibold">{t('emptyTitle')}</p>
            <p className="text-muted-foreground mt-1">{t('emptySubtitle')}</p>
          </div>
        </div>
      )}
    </div>
  )
})
