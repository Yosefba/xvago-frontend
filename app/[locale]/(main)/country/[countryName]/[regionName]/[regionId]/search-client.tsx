'use client'

import { useMemo, useCallback, useEffect } from 'react'
import { HotelList } from '@/components/DialogButton/HotelList'
import { useFiltersFromUrl } from '@/lib/hooks/use-search-params'
import { useAvailableFilters, useInfiniteHotelSearch } from '@/lib/hooks/use-hotel-search'
import { SearchResultDto } from '@/lib/api/hotels'
import { useCurrencyStore } from '@/lib/stores/currency-store'

type SearchClientProps = {
  regionId: number
  regionName: string
  initialData: SearchResultDto
}

export default function SearchClient({ regionId, regionName, initialData }: SearchClientProps) {
  const { filters, updateFilter, clearFilters, hasFilters, activeFilterCount } = useFiltersFromUrl()
  const setCurrencyFromBackend = useCurrencyStore(state => state.setCurrencyFromBackend)

  const { data, isPending, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteHotelSearch({
      regionId,
      regionName,
      initialData,
    })

  const firstPage = data?.pages?.[0]
  const searchId = firstPage?.searchId
  const hotels = useMemo(() => data?.pages?.flatMap(page => page.hotels) ?? [], [data])

  useEffect(() => {
    if (firstPage?.effectiveCurrency) {
      setCurrencyFromBackend(firstPage.effectiveCurrency, firstPage.currencySource)
    }
  }, [firstPage?.effectiveCurrency, firstPage?.currencySource, setCurrencyFromBackend])

  const { data: availableFilters, isLoading: loadingFilters } = useAvailableFilters(searchId)

  const loadMore = useCallback(() => {
    if (hasNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage])

  const hasMore = Boolean(hasNextPage)

  const applyingFilters = isFetching && !isPending && !isFetchingNextPage
  const isLoading = isPending

  return (
    <HotelList
      hotels={isLoading ? [] : hotels}
      onLoadMore={loadMore}
      hasMore={hasMore}
      isLoading={isFetchingNextPage}
      initialLoading={isLoading}
      searchId={searchId}
      scrollKey={`region-${regionId}`}
      filters={filters}
      availableFilters={availableFilters ?? null}
      loadingFilters={loadingFilters}
      applyingFilters={applyingFilters}
      activeFilterCount={activeFilterCount}
      hasFilters={hasFilters}
      onFilterChange={updateFilter}
      onClearFilters={clearFilters}
    />
  )
}
