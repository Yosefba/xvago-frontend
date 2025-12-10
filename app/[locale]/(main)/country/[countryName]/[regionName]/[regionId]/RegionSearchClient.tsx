'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { TriangleAlert } from 'lucide-react';
import { HotelList } from '@/components/DialogButton/HotelList';
import { getSearchPage, getAvailableFilters } from '@/lib/api/hotels';
import type { HotelDto, AvailableFilters, HotelFilters, SearchResultDto } from '@/lib/api/hotels';
import { useFilters } from '@/hooks/useFilters';

interface RegionSearchClientProps {
  regionId: number;
  regionName: string;
  initialData: SearchResultDto;
}

/**
 * Client component for region search page
 * Handles filters, pagination, and infinite scroll
 * Receives initial server-rendered data for SEO
 */
export default function RegionSearchClient({ regionId, initialData }: RegionSearchClientProps) {
  // State management
  const [allHotels, setAllHotels] = useState<HotelDto[]>(initialData.hotels);
  const [pagination, setPagination] = useState(initialData.pagination);
  const [searchId] = useState(initialData.searchId);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error] = useState<string | null>(null);

  // Filter management with URL synchronization
  const { filters, updateFilter, clearFilters, hasFilters, activeFilterCount } = useFilters({
    syncWithUrl: true,
    readFromUrlOnInit: true,
  });
  const [availableFilters, setAvailableFilters] = useState<AvailableFilters | null>(null);
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [applyingFilters, setApplyingFilters] = useState(false);

  // Debounce timer ref for filter changes
  const filterDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track the previous filters to detect actual changes (not just initialization)
  const prevFiltersRef = useRef<HotelFilters>({});

  // Fetch available filters when component mounts
  useEffect(() => {
    if (!searchId) return;

    let isMounted = true;
    setLoadingFilters(true);

    getAvailableFilters(searchId)
      .then(filters => {
        if (isMounted) {
          setAvailableFilters(filters);
        }
      })
      .catch(error => {
        console.error('Failed to fetch available filters:', error);
      })
      .finally(() => {
        if (isMounted) {
          setLoadingFilters(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [searchId]);

  // Apply filters with debouncing
  useEffect(() => {
    if (!searchId) return;

    // Check if filters actually changed
    const filtersChanged = JSON.stringify(filters) !== JSON.stringify(prevFiltersRef.current);

    if (!filtersChanged) {
      return;
    }

    const hasActiveFilters = Object.keys(filters).length > 0;

    // Skip if this is just initialization (going from empty to empty)
    const wasEmpty = Object.keys(prevFiltersRef.current).length === 0;
    if (!hasActiveFilters && wasEmpty) {
      prevFiltersRef.current = filters;
      return;
    }

    // Clear any existing timeout
    if (filterDebounceRef.current) {
      clearTimeout(filterDebounceRef.current);
    }

    // Debounce filter changes (300ms for most filters, immediate for checkboxes)
    const shouldDebounce = filters.minPrice || filters.maxPrice;
    const debounceTime = shouldDebounce ? 300 : 0;

    filterDebounceRef.current = setTimeout(async () => {
      setApplyingFilters(true);

      try {
        const result = await getSearchPage(searchId, 1, 20, filters);
        setAllHotels(result.hotels);
        setPagination(result.pagination);

        // Update previous filters
        prevFiltersRef.current = filters;
      } catch (error) {
        console.error('Failed to apply filters:', error);
      } finally {
        setApplyingFilters(false);
      }
    }, debounceTime);

    return () => {
      if (filterDebounceRef.current) {
        clearTimeout(filterDebounceRef.current);
      }
    };
  }, [filters, searchId]);

  // Load more hotels for infinite scroll
  const loadMoreHotels = useCallback(async () => {
    if (!searchId || !pagination || loadingMore) return;
    if (pagination.page >= pagination.totalPages) return;

    setLoadingMore(true);

    try {
      const nextPage = pagination.page + 1;
      const result = await getSearchPage(searchId, nextPage, 20, filters);

      setAllHotels(prev => [...prev, ...result.hotels]);
      setPagination(result.pagination);
    } catch (error) {
      console.error('Failed to load more hotels:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [searchId, pagination, loadingMore, filters]);

  const hasMore = pagination ? pagination.page < pagination.totalPages : false;

  // Error state
  if (error) {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div className="mx-auto max-w-6xl px-4 py-6">
            <Alert variant="destructive" className="border-destructive/60 bg-destructive/10">
              <AlertTitle className="flex items-center gap-2 text-base font-semibold">
                <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                Error loading hotels
              </AlertTitle>
              <AlertDescription className="text-sm leading-relaxed text-destructive-foreground/90">{error}</AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  // Results view
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <HotelList
            hotels={allHotels}
            onLoadMore={loadMoreHotels}
            hasMore={hasMore}
            isLoading={loadingMore}
            initialLoading={false}
            searchId={searchId}
            scrollKey={`region-${regionId}`}
            filters={filters}
            availableFilters={availableFilters}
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
