'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useExplore } from '@/hooks/useExplore'
import type { ExploreLocationSearchResult } from '@/lib/api/explore'
import { AttractionCard } from './_components/AttractionCard'
import { AttractionDialog } from './_components/AttractionDialog'
import { ExploreLocationPicker } from './_components/ExploreLocationPicker'
import { ExploreSkeleton, StateMessage } from './_components/ExploreStates'
import { EXPLORE_PAGE_SIZE, exploreTabs } from './_lib/exploreConstants'
import { formatScopeLabel, parsePositivePage } from './_lib/exploreFormatting'

const ATTRACTION_DIALOG_CLOSE_MS = 220

export default function ExploreClient() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isRoutePending, startTransition] = useTransition()
  const [optimisticPlaceId, setOptimisticPlaceId] = useState<string | null>()
  const [closingPlaceId, setClosingPlaceId] = useState<string>()
  const closeRouteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const city = searchParams.get('city') ?? undefined
  const country = searchParams.get('country') ?? undefined
  const requestScopeType = city && country ? 'city' : country ? 'country' : undefined
  const pageParam = searchParams.get('page')
  const productPageParam = searchParams.get('productPage')
  const page = parsePositivePage(pageParam)
  const urlPlaceId = searchParams.get('place') ?? undefined
  const selectedPlaceId =
    isRoutePending && optimisticPlaceId !== undefined
      ? (optimisticPlaceId ?? undefined)
      : urlPlaceId
  const dialogOpen = Boolean(selectedPlaceId) && selectedPlaceId !== closingPlaceId
  const productPage = selectedPlaceId ? parsePositivePage(productPageParam) : 1

  const clearPendingClose = useCallback(() => {
    if (closeRouteTimerRef.current) {
      clearTimeout(closeRouteTimerRef.current)
      closeRouteTimerRef.current = null
    }
    setClosingPlaceId(undefined)
  }, [])

  const updateExploreParams = useCallback(
    (
      updates: Record<string, string | number | undefined | null>,
      mode: 'push' | 'replace' = 'push'
    ) => {
      const params = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '' || value === 1) {
          params.delete(key)
          return
        }
        params.set(key, String(value))
      })
      const queryString = params.toString()
      const href = queryString ? `${pathname}?${queryString}` : pathname
      startTransition(() => {
        router[mode](href, { scroll: false })
      })
    },
    [pathname, router, searchParams, startTransition]
  )

  useEffect(() => {
    return () => {
      if (closeRouteTimerRef.current) {
        clearTimeout(closeRouteTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if ((pageParam && page === 1) || (!selectedPlaceId && productPageParam)) {
      updateExploreParams(
        { page: page === 1 ? undefined : page, productPage: undefined },
        'replace'
      )
    }
  }, [page, pageParam, productPageParam, selectedPlaceId, updateExploreParams])

  useEffect(() => {
    if (productPageParam && productPage === 1) {
      updateExploreParams({ productPage: undefined }, 'replace')
    }
  }, [productPage, productPageParam, updateExploreParams])

  const query = useExplore({
    category: 'things_to_do',
    scopeType: requestScopeType,
    city,
    country,
    page,
    pageSize: EXPLORE_PAGE_SIZE,
  })

  const items = useMemo(() => query.data?.groups.things_to_do ?? [], [query.data])
  const selectedAttraction = useMemo(
    () => items.find(item => item.placeId === selectedPlaceId),
    [items, selectedPlaceId]
  )
  const pagination = query.data?.pagination
  const scopeLabel = formatScopeLabel(
    query.data?.scopeUsed.city ?? city,
    query.data?.scopeUsed.country ?? country
  )

  useEffect(() => {
    if (!pagination || pagination.totalPages === 0 || page <= pagination.totalPages) return
    updateExploreParams({ page: pagination.totalPages }, 'replace')
  }, [page, pagination, updateExploreParams])

  function selectLocation(location: ExploreLocationSearchResult) {
    clearPendingClose()
    setOptimisticPlaceId(null)
    updateExploreParams({
      city: location.name,
      country: location.countryCode,
      page: undefined,
      place: undefined,
      productPage: undefined,
    })
  }

  const content = (
    <>
      <section className="bg-background/95 px-4 py-4 backdrop-blur sm:py-5 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4">
          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Explore</h1>
              <ExploreLocationPicker label={scopeLabel} onSelect={selectLocation} />
            </div>
            <p className="text-muted-foreground mt-1 text-sm text-pretty">
              {scopeLabel
                ? `Attractions and experiences for ${scopeLabel}`
                : 'Attractions and experiences'}
            </p>
          </div>
          <ExploreTabBar />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-5 sm:py-6 md:px-8">
        {query.isLoading ? (
          <ExploreSkeleton />
        ) : query.error ? (
          <StateMessage title="Explore Is Unavailable" body="Please try again in a moment." />
        ) : items.length === 0 ? (
          <StateMessage title="No Attractions Found Yet" body="Try a broader city or country." />
        ) : (
          <>
            {query.data && query.data.fallbackLevel > 0 ? (
              <div className="bg-muted/40 text-muted-foreground mb-4 rounded-md border px-3 py-2 text-sm">
                Showing {query.data.scopeUsed.type} results because the original scope was sparse.
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map(item => (
                <AttractionCard
                  key={item.id}
                  item={item}
                  selected={item.placeId === selectedPlaceId}
                  onOpen={() => {
                    clearPendingClose()
                    setOptimisticPlaceId(item.placeId)
                    updateExploreParams({ place: item.placeId, productPage: undefined })
                  }}
                />
              ))}
            </div>
            {pagination && pagination.totalPages > 1 ? (
              <ExplorePagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                hasPreviousPage={pagination.hasPreviousPage}
                hasNextPage={pagination.hasNextPage}
                disabled={query.isFetching}
                onPageChange={nextPage => {
                  clearPendingClose()
                  setOptimisticPlaceId(null)
                  updateExploreParams({
                    page: nextPage,
                    place: undefined,
                    productPage: undefined,
                  })
                }}
              />
            ) : null}
          </>
        )}
      </section>
    </>
  )

  return (
    <main className="bg-background flex min-h-screen flex-col overflow-x-hidden md:min-h-0 md:flex-1 md:overflow-hidden">
      <div className="md:hidden">{content}</div>

      <ScrollArea
        className="scroll-area-subtle hidden min-h-0 flex-1 md:block"
        viewportClassName="overscroll-contain"
      >
        {content}
      </ScrollArea>

      <AttractionDialog
        attraction={selectedAttraction}
        fallbackPlaceId={selectedPlaceId}
        open={dialogOpen}
        onOpenChange={open => {
          if (!open && selectedPlaceId) {
            setClosingPlaceId(selectedPlaceId)
            setOptimisticPlaceId(null)
            if (closeRouteTimerRef.current) clearTimeout(closeRouteTimerRef.current)
            closeRouteTimerRef.current = setTimeout(() => {
              closeRouteTimerRef.current = null
              updateExploreParams({ place: undefined, productPage: undefined }, 'replace')
            }, ATTRACTION_DIALOG_CLOSE_MS)
          } else if (open && selectedPlaceId !== closingPlaceId) {
            clearPendingClose()
          } else {
            setOptimisticPlaceId(null)
            updateExploreParams({ place: undefined, productPage: undefined }, 'replace')
          }
        }}
        productPage={productPage}
        onProductPageChange={nextPage => updateExploreParams({ productPage: nextPage })}
        request={{ scopeType: requestScopeType, city, country }}
      />
    </main>
  )
}

function ExploreTabBar() {
  return (
    <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
      {exploreTabs.map(tab => {
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            type="button"
            disabled={!tab.active}
            className={`focus-visible:ring-ring inline-flex h-10 shrink-0 touch-manipulation items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed ${
              tab.active
                ? 'bg-foreground text-background shadow-sm'
                : 'text-foreground/80 hover:text-foreground'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

function ExplorePagination({
  page,
  totalPages,
  hasPreviousPage,
  hasNextPage,
  disabled,
  onPageChange,
}: {
  page: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
  disabled: boolean
  onPageChange: (page: number) => void
}) {
  return (
    <div className="mt-6 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted-foreground text-sm">
        Page {page} of {totalPages}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        <button
          type="button"
          disabled={!hasPreviousPage || disabled}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="focus-visible:ring-ring inline-flex h-11 touch-manipulation items-center justify-center gap-1 rounded-md border px-3 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </button>
        <button
          type="button"
          disabled={!hasNextPage || disabled}
          onClick={() => onPageChange(page + 1)}
          className="focus-visible:ring-ring inline-flex h-11 touch-manipulation items-center justify-center gap-1 rounded-md border px-3 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
