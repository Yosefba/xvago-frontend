// hooks/useRegionSearch.ts
'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { hotelsSearch, getSearchPage, getAvailableFilters } from '@/lib/api/hotels';
import type { HotelDto, AvailableFilters, HotelFilters } from '@/lib/api/hotels';
import { useFilters } from './useFilters';
import { RoomOccupancyConfig } from '@/types/general';

interface RegionSearchParams {
  regionId: number;
  regionName: string;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
}

/**
 * useRegionSearch manages hotel search state for region-based searches.
 * It handles:
 * - Fetching hotel data when search params change
 * - Filter management with URL synchronization
 * - Infinite scroll pagination with getSearchPage
 * - Available filters fetching
 */
export function useRegionSearch({ regionId, regionName, checkIn, checkOut, guests }: RegionSearchParams) {
  // State management
  const [allHotels, setAllHotels] = useState<HotelDto[]>([]);
  const [pagination, setPagination] = useState<{ page: number; pageSize: number; totalPages: number } | null>(null);
  const [searchId, setSearchId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalHotels, setTotalHotels] = useState<number>();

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

  // Initial search when component mounts or search params change
  useEffect(() => {
    if (!regionId || !checkIn || !checkOut) {
      setError('Missing required search parameters');
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    // Build search metadata with region_id
    const searchMetadata = {
      region_id: regionId,
      region_name: regionName,
      check_in: checkIn,
      check_out: checkOut,
      guests: guests,
    };

    hotelsSearch(searchMetadata)
      .then(result => {
        if (isMounted) {
          setAllHotels(result.hotels);
          setPagination(result.pagination);
          setSearchId(result.searchId);
          setTotalHotels(result.total);
          // Reset filter tracking when new search completes
          prevFiltersRef.current = {};
        }
      })
      .catch(error => {
        console.error('Failed to fetch hotels:', error);
        if (isMounted) {
          setError('Failed to load hotels. Please try again.');
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [regionId, regionName, checkIn, checkOut, guests]);

  // Fetch available filters when searchId is available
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
        setTotalHotels(result.total);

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

  return {
    // Hotel data
    allHotels,
    totalHotels,
    pagination,
    searchId,
    // Loading states
    loading,
    loadingMore,
    error,
    hasMore,
    // Filter-related
    filters,
    updateFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
    availableFilters,
    loadingFilters,
    applyingFilters,
    // Actions
    loadMoreHotels,
  };
}
