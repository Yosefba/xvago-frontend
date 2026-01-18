'use client'

import { useMemo, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { HotelList } from '@/components/DialogButton/HotelList'
import { useFiltersFromUrl } from '@/lib/hooks/use-search-params'
import { useAvailableFilters, useInfiniteDestinationSearch } from '@/lib/hooks/use-hotel-search'
import { parseDestinationSlug } from '@/lib/search/destination-slug'

/**
 * CSR Destination Search Page
 * Client-side rendered page for interactive searches from SearchPreviewWidget
 * No server-side data fetching - all data loaded via React Query
 */
export default function CSRDestinationSearchPage() {
  const params = useParams()

  const { id: destinationId, nameFromSlug } = parseDestinationSlug(params.slug as string)
  const destinationName = nameFromSlug ?? (params.slug as string)

  const { filters, updateFilter, clearFilters, hasFilters, activeFilterCount } = useFiltersFromUrl()

  // Pure client-side fetch - no initialData
  const { data, isPending, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteDestinationSearch({
      destinationId: destinationId ?? '',
      destinationName,
      // No initialData - pure CSR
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
      scrollKey={`csr-destination-${destinationId}`}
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
