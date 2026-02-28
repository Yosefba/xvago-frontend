'use client'

import { useMemo, useCallback } from 'react'
import { HotelList } from '@/components/DialogButton/HotelList'
import { useFiltersFromUrl } from '@/lib/hooks/use-search-params'
import { useAvailableFilters, useInfiniteDestinationSearch } from '@/lib/hooks/use-hotel-search'
import { useSelectedCurrency } from '@/lib/hooks/use-selected-currency'
import type { SearchResultDto } from '@/lib/api/hotels'

type SearchClientProps = {
  destinationId: string
  destinationName: string
  initialData: SearchResultDto
}

export default function SearchClient({
  destinationId,
  destinationName,
  initialData,
}: SearchClientProps) {
  const { filters, updateFilter, clearFilters, hasFilters, activeFilterCount } = useFiltersFromUrl()
  const selectedCurrency = useSelectedCurrency()

  const { data, isPending, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteDestinationSearch({
      destinationId,
      destinationName,
      initialData,
    })

  const firstPage = data?.pages?.[0]
  const searchId = firstPage?.searchId
  const hotels = useMemo(() => data?.pages?.flatMap(page => page.hotels) ?? [], [data])

  const { data: availableFilters, isLoading: loadingFilters } = useAvailableFilters(searchId)

  const loadMore = useCallback(() => {
    if (hasNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage])

  const hasMore = Boolean(hasNextPage)

  const isRefreshingResults = isFetching && !isPending && !isFetchingNextPage
  const isCurrencySyncing = Boolean(
    firstPage?.effectiveCurrency &&
      firstPage.effectiveCurrency !== selectedCurrency &&
      isRefreshingResults
  )
  const applyingFilters = isRefreshingResults && !isCurrencySyncing
  const isLoading = isPending || isCurrencySyncing
  const showFilterSkeleton = loadingFilters || (!searchId && isLoading)

  return (
    <HotelList
      hotels={isLoading ? [] : hotels}
      onLoadMore={loadMore}
      hasMore={hasMore}
      isLoading={isFetchingNextPage}
      initialLoading={isLoading}
      searchId={searchId}
      scrollKey={`destination-${destinationId}`}
      filters={filters}
      availableFilters={availableFilters ?? null}
      loadingFilters={showFilterSkeleton}
      applyingFilters={applyingFilters}
      activeFilterCount={activeFilterCount}
      hasFilters={hasFilters}
      onFilterChange={updateFilter}
      onClearFilters={clearFilters}
    />
  )
}
