'use client';

import { useMemo, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { HotelList } from '@/components/DialogButton/HotelList';
import { useFiltersFromUrl } from '@/lib/hooks/use-search-params';
import { useAvailableFilters, useInfiniteHotelSearch } from '@/lib/hooks/use-hotel-search';

/**
 * CSR Region Search Page
 * Client-side rendered page for interactive searches from SearchPreviewWidget
 * No server-side data fetching - all data loaded via React Query
 */
export default function CSRRegionSearchPage() {
  const params = useParams();

  const regionId = Number(params.regionId);
  const regionName = decodeURIComponent(params.regionName as string);

  const { filters, updateFilter, clearFilters, hasFilters, activeFilterCount } = useFiltersFromUrl();

  // Pure client-side fetch - no initialData
  const { data, isPending, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteHotelSearch({
    regionId,
    regionName,
    // No initialData - pure CSR
  });

  const firstPage = data?.pages?.[0];
  const searchId = firstPage?.searchId;
  const hotels = useMemo(() => data?.pages?.flatMap(page => page.hotels) ?? [], [data]);

  const { data: availableFilters, isLoading: loadingFilters } = useAvailableFilters(searchId);

  const loadMore = useCallback(() => {
    if (hasNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage]);

  const hasMore = Boolean(hasNextPage);
  const applyingFilters = isFetching && !isPending && !isFetchingNextPage;
  const isLoading = isPending;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <HotelList
            hotels={isLoading ? [] : hotels}
            onLoadMore={loadMore}
            hasMore={hasMore}
            isLoading={isFetchingNextPage}
            initialLoading={isLoading}
            searchId={searchId}
            scrollKey={`csr-region-${regionId}`}
            filters={filters}
            availableFilters={availableFilters ?? null}
            loadingFilters={loadingFilters}
            applyingFilters={applyingFilters}
            activeFilterCount={activeFilterCount}
            hasFilters={hasFilters}
            onFilterChange={updateFilter}
            onClearFilters={clearFilters}
          />
        </div>
      </div>
    </div>
  );
}
