'use client'

import { useMemo, useCallback, type ReactNode } from 'react'
import { HotelList } from '@/components/DialogButton/HotelList'
import { useFiltersFromUrl } from '@/lib/hooks/use-search-params'
import { useAvailableFilters, useInfiniteHotelSearch } from '@/lib/hooks/use-hotel-search'
import { SearchResultDto } from '@/lib/api/hotels'

type SearchClientProps = {
  regionId: number
  regionNameLocalized: string
  initialData: SearchResultDto
  resultsHeader?: ReactNode
}

export default function SearchClient({
  regionId,
  regionNameLocalized,
  initialData,
  resultsHeader,
}: SearchClientProps) {
  const { filters, updateFilter, clearFilters, hasFilters, activeFilterCount } = useFiltersFromUrl()

  const { data, isPending, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteHotelSearch({
      regionId,
      regionName: regionNameLocalized,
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
  const applyingFilters = false
  const isLoading = isPending || isRefreshingResults
  const showFilterSkeleton = loadingFilters || (!searchId && isLoading)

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
      loadingFilters={showFilterSkeleton}
      applyingFilters={applyingFilters}
      activeFilterCount={activeFilterCount}
      hasFilters={hasFilters}
      onFilterChange={updateFilter}
      onClearFilters={clearFilters}
      filterSidebarClassName="md:top-0"
      resultsHeader={resultsHeader}
    />
  )
}
