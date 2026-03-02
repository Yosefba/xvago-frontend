'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, X } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useRouter } from '@/i18n/routing'
import { hotelsSearch, getAvailableFilters, getSearchPage } from '@/lib/api/hotels'
import type { HotelFilters } from '@/lib/api/hotels'
import { useHotelsDialogStore, EMPTY_FILTERS_KEY } from '@/stores/hotelsDialogStore'
import { useBooking } from '@/hooks/useBooking'
import { useAdoptCurrencyResolution } from '@/lib/hooks/use-adopt-currency-resolution'
import { useCurrencyStore } from '@/lib/stores/currency-store'
import { useIsMobile } from '@/hooks/use-mobile'
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/dialog'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const HotelList = dynamic(
  () => import('./HotelList').then(mod => ({ default: mod.HotelList })),
  {
    ssr: false,
    loading: () => <div className="min-h-[320px] w-full" />,
  }
)

const HotelPage = dynamic(() => import('../HotelPage/HotelPage'), {
  ssr: false,
  loading: () => <div className="min-h-[320px] w-full" />,
})

const PaymentForm = dynamic(
  () => import('../PaymentForm').then(mod => ({ default: mod.PaymentForm })),
  { ssr: false }
)

const SlideFromRightDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { fullScreen?: boolean }
>(({ className, children, fullScreen, ...props }, ref) => {
  return (
    <DialogPortal>
      {!fullScreen && <DialogOverlay className="bg-black/50" />}
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          'bg-background z-50 flex flex-col',
          fullScreen
            ? 'fixed inset-0 h-full w-full'
            : 'fixed top-1/2 left-1/2 h-screen max-h-screen w-full max-w-7xl -translate-x-1/2 -translate-y-1/2',
          'data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=open]:duration-300',
          'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=closed]:duration-200',
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
})

SlideFromRightDialogContent.displayName = 'SlideFromRightDialogContent'

const VIEW_TRANSITION = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -16 },
  transition: { duration: 0.22, ease: 'easeOut' as const },
}

function getActiveFilterCount(filters: HotelFilters) {
  let count = 0
  if (filters.kind) count++
  if (filters.minStarRating || filters.maxStarRating) count++
  if (filters.minPrice || filters.maxPrice) count++
  if (filters.freeCancellation === 'true') count++
  if (filters.mealPlans) count += filters.mealPlans.split(',').filter(Boolean).length
  if (filters.features) count += filters.features.split(',').filter(Boolean).length
  if (filters.maxDistanceToCenter) count++
  if (filters.hotelName) count++
  return count
}

export function HotelsDialogHost() {
  const router = useRouter()
  const isMobile = useIsMobile()
  const scrollContainerRef = React.useRef<HTMLDivElement>(null)
  const filterDebounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const filterAbortRef = React.useRef<AbortController | null>(null)
  const previousCurrencyRevisionRef = React.useRef<number | null>(null)

  const currencyRevision = useCurrencyStore(state => state.currencyRevision)
  const { prebook, createBooking } = useBooking()

  const activeRouteState = useHotelsDialogStore(state => state.activeRouteState)
  const sessionsByMessageId = useHotelsDialogStore(state => state.sessionsByMessageId)
  const close = useHotelsDialogStore(state => state.close)
  const toDetail = useHotelsDialogStore(state => state.toDetail)
  const toPayment = useHotelsDialogStore(state => state.toPayment)
  const backToList = useHotelsDialogStore(state => state.backToList)
  const backToDetail = useHotelsDialogStore(state => state.backToDetail)
  const hydrateFromUrl = useHotelsDialogStore(state => state.hydrateFromUrl)
  const updateFilters = useHotelsDialogStore(state => state.updateFilters)
  const clearFilters = useHotelsDialogStore(state => state.clearFilters)
  const loadMore = useHotelsDialogStore(state => state.loadMore)
  const setSessionLoading = useHotelsDialogStore(state => state.setSessionLoading)
  const setSessionInitialSearchResult = useHotelsDialogStore(state => state.setSessionInitialSearchResult)
  const setSessionFilteredSearchResult = useHotelsDialogStore(state => state.setSessionFilteredSearchResult)
  const setSessionAvailableFilters = useHotelsDialogStore(state => state.setSessionAvailableFilters)
  const setSessionLoadingFilters = useHotelsDialogStore(state => state.setSessionLoadingFilters)
  const setSessionApplyingFilters = useHotelsDialogStore(state => state.setSessionApplyingFilters)
  const resetSessionSearchContext = useHotelsDialogStore(state => state.resetSessionSearchContext)

  const activeMessageId = activeRouteState.messageId
  const activeSession = activeMessageId ? sessionsByMessageId[activeMessageId] : undefined
  const dialogOpen = activeRouteState.open && Boolean(activeSession)
  const hasSession = Boolean(activeSession)
  const sessionMetadata = activeSession?.metadata
  const sessionSearchId = activeSession?.searchId ?? ''
  const sessionInitialLoadComplete = activeSession?.initialLoadComplete ?? false
  const sessionAvailableFiltersSearchId = activeSession?.availableFiltersSearchId
  const sessionLastAppliedFiltersKey = activeSession?.lastAppliedFiltersKey ?? EMPTY_FILTERS_KEY

  const filters = React.useMemo<HotelFilters>(() => activeSession?.filters ?? {}, [activeSession?.filters])
  const filtersKey = React.useMemo(() => JSON.stringify(filters), [filters])
  const hasFilters = React.useMemo(() => Object.keys(filters).length > 0, [filters])
  const activeFilterCount = React.useMemo(() => getActiveFilterCount(filters), [filters])

  useAdoptCurrencyResolution({
    effectiveCurrency: activeSession?.effectiveCurrency,
    currencySource: activeSession?.effectiveCurrencySource,
  })

  React.useEffect(() => {
    hydrateFromUrl()

    const handlePopState = () => {
      hydrateFromUrl()
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [hydrateFromUrl])

  React.useEffect(() => {
    if (previousCurrencyRevisionRef.current === null) {
      previousCurrencyRevisionRef.current = currencyRevision
      return
    }

    if (previousCurrencyRevisionRef.current === currencyRevision) {
      return
    }

    previousCurrencyRevisionRef.current = currencyRevision

    if (dialogOpen && activeMessageId) {
      resetSessionSearchContext(activeMessageId)
    }
  }, [currencyRevision, dialogOpen, activeMessageId, resetSessionSearchContext])

  React.useEffect(() => {
    if (!dialogOpen || !sessionMetadata || !activeMessageId) {
      return
    }

    if (sessionInitialLoadComplete) {
      return
    }

    const controller = new AbortController()

    setSessionLoading(activeMessageId, true)

    const searchRequest = {
      destination: sessionMetadata.destination,
      check_in: sessionMetadata.check_in,
      check_out: sessionMetadata.check_out,
      hotel_name: sessionMetadata.hotel_name,
      guests: sessionMetadata.guests,
    }

    hotelsSearch(searchRequest, undefined, undefined, filters, controller.signal)
      .then(result => {
        if (controller.signal.aborted) {
          return
        }

        setSessionInitialSearchResult(activeMessageId, result)
      })
      .catch(error => {
        if (controller.signal.aborted) {
          return
        }

        console.error('Failed to fetch hotels:', error)
      })
      .finally(() => {
        setSessionLoading(activeMessageId, false)
      })

    return () => {
      controller.abort()
    }
  }, [
    activeMessageId,
    dialogOpen,
    filters,
    sessionInitialLoadComplete,
    sessionMetadata,
    setSessionInitialSearchResult,
    setSessionLoading,
  ])

  React.useEffect(() => {
    if (!dialogOpen || !activeMessageId || !sessionSearchId) {
      return
    }

    if (sessionAvailableFiltersSearchId === sessionSearchId) {
      return
    }

    const controller = new AbortController()
    setSessionLoadingFilters(activeMessageId, true)

    getAvailableFilters(sessionSearchId, controller.signal)
      .then(result => {
        if (controller.signal.aborted) {
          return
        }

        setSessionAvailableFilters(activeMessageId, result, sessionSearchId)
      })
      .catch(error => {
        if (controller.signal.aborted) {
          return
        }

        console.error('Failed to fetch available filters:', error)
      })
      .finally(() => {
        setSessionLoadingFilters(activeMessageId, false)
      })

    return () => {
      controller.abort()
    }
  }, [
    activeMessageId,
    dialogOpen,
    sessionAvailableFiltersSearchId,
    sessionSearchId,
    setSessionAvailableFilters,
    setSessionLoadingFilters,
  ])

  React.useEffect(() => {
    if (!dialogOpen || !activeMessageId || !sessionSearchId) {
      return
    }

    if (filtersKey === sessionLastAppliedFiltersKey) {
      return
    }

    if (filterDebounceRef.current) {
      clearTimeout(filterDebounceRef.current)
    }

    if (filterAbortRef.current) {
      filterAbortRef.current.abort()
      filterAbortRef.current = null
    }

    const shouldDebounce = Boolean(filters.minPrice || filters.maxPrice)
    const debounceTime = shouldDebounce ? 300 : 0

    filterDebounceRef.current = setTimeout(async () => {
      const controller = new AbortController()
      filterAbortRef.current = controller
      setSessionApplyingFilters(activeMessageId, true)

      try {
        const result = await getSearchPage(
          sessionSearchId,
          1,
          20,
          filters,
          undefined,
          undefined,
          controller.signal
        )

        if (controller.signal.aborted) {
          return
        }

        setSessionFilteredSearchResult(activeMessageId, result, filtersKey)
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        console.error('Failed to apply filters:', error)
      } finally {
        setSessionApplyingFilters(activeMessageId, false)

        if (filterAbortRef.current === controller) {
          filterAbortRef.current = null
        }
      }
    }, debounceTime)

    return () => {
      if (filterDebounceRef.current) {
        clearTimeout(filterDebounceRef.current)
        filterDebounceRef.current = null
      }

      if (filterAbortRef.current) {
        filterAbortRef.current.abort()
        filterAbortRef.current = null
      }

      setSessionApplyingFilters(activeMessageId, false)
    }
  }, [
    activeMessageId,
    dialogOpen,
    filters,
    filtersKey,
    sessionLastAppliedFiltersKey,
    sessionSearchId,
    setSessionApplyingFilters,
    setSessionFilteredSearchResult,
  ])

  const handleHotelClick = React.useCallback(
    (hotelId: number) => {
      toDetail(String(hotelId))
    },
    [toDetail]
  )

  const handleLoadMore = React.useCallback(() => {
    void loadMore()
  }, [loadMore])

  const handleFilterChange = React.useCallback(
    <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => {
      updateFilters(key, value)
    },
    [updateFilters]
  )

  const handleBack = React.useCallback(() => {
    if (activeRouteState.view === 'payment') {
      backToDetail()
      return
    }

    backToList()
  }, [activeRouteState.view, backToDetail, backToList])

  const handleClose = React.useCallback(() => {
    close()
  }, [close])

  if (!hasSession && !activeRouteState.open) {
    return null
  }

  const hotelId = activeRouteState.hotelId
  const rateHash = activeRouteState.rateHash
  const title = activeSession?.metadata.destination ?? ''

  const pagination = activeSession?.pagination
  const hasMore = pagination ? pagination.page < pagination.totalPages : false

  return (
    <Dialog modal={false} open={dialogOpen} onOpenChange={isOpen => !isOpen && handleClose()}>
      <SlideFromRightDialogContent
        fullScreen={isMobile}
        onInteractOutside={event => event.preventDefault()}
        className="border"
      >
        <VisuallyHidden>
          <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
        </VisuallyHidden>

        <div
          ref={scrollContainerRef}
          className={cn('flex flex-1 flex-col overflow-auto', 'bg-background px-0', 'scrollable')}
        >
          <div
            className={cn(
              'sticky top-0 z-20 flex w-full items-center justify-between',
              'px-4 md:px-8',
              'h-[var(--header-height)] shrink-0',
              'bg-background/80 border-b backdrop-blur-md'
            )}
          >
            {activeRouteState.view !== 'list' && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                className="h-10 w-10 rounded-full"
              >
                <ArrowLeft size={20} />
              </Button>
            )}

            {activeRouteState.view === 'list' && <div className="h-10 w-10" />}

            <div className="absolute left-1/2 max-w-[50%] -translate-x-1/2">
              <span className="block overflow-hidden text-center text-sm font-medium text-ellipsis whitespace-nowrap sm:text-[0.9375rem]">
                {title}
              </span>
            </div>

            {activeRouteState.view === 'payment' ||
            (activeRouteState.view === 'detail' && !isMobile) ||
            activeRouteState.view === 'list' ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="h-10 w-10 rounded-full"
              >
                <X size={20} />
              </Button>
            ) : (
              <div className="h-10 w-10" />
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {activeRouteState.view === 'list' && activeSession && (
              <motion.div key="dialog-hotels-list" {...VIEW_TRANSITION} className="flex flex-1 flex-col">
                <HotelList
                  hotels={activeSession.allHotels}
                  onLoadMore={handleLoadMore}
                  hasMore={hasMore}
                  isLoading={activeSession.loadingMore}
                  initialLoading={activeSession.loading}
                  isDialogOpen={dialogOpen}
                  scrollKey={activeMessageId}
                  onHotelClick={handleHotelClick}
                  filters={activeSession.filters}
                  availableFilters={activeSession.availableFilters}
                  loadingFilters={activeSession.loadingFilters}
                  applyingFilters={activeSession.applyingFilters}
                  activeFilterCount={activeFilterCount}
                  hasFilters={hasFilters}
                  onFilterChange={handleFilterChange}
                  onClearFilters={clearFilters}
                  scrollContainerRef={scrollContainerRef}
                />
              </motion.div>
            )}

            {activeRouteState.view === 'detail' && hotelId && activeSession && (
              <motion.div key="dialog-hotels-detail" {...VIEW_TRANSITION} className="flex flex-1 flex-col">
                <HotelPage
                  hotelId={hotelId}
                  checkIn={activeSession.metadata.check_in}
                  checkOut={activeSession.metadata.check_out}
                  guests={activeSession.metadata.guests}
                  onBook={toPayment}
                />
              </motion.div>
            )}

            {activeRouteState.view === 'payment' && rateHash && hotelId && activeSession && (
              <motion.div key="dialog-hotels-payment" {...VIEW_TRANSITION} className="flex flex-1">
                <div className="flex flex-1 overflow-auto sm:p-6">
                  <PaymentForm
                    rateHash={rateHash}
                    expectedHid={parseInt(hotelId, 10)}
                    onBack={backToDetail}
                    onSuccess={bookingReference => {
                      handleClose()
                      router.push(`/booking/${bookingReference}`)
                    }}
                    prebook={prebook}
                    createBooking={createBooking}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SlideFromRightDialogContent>
    </Dialog>
  )
}
