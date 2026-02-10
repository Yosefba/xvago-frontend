// hooks/useBookings.ts
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { getUserBookings } from '../lib/api/bookings'
import {
  BOOKINGS_PAGE_SIZE_DEFAULT,
  bookingsListQueryOptions,
  bookingsQueryKey,
  createBookingsQueryParams,
  type BookingsFilter,
} from '@/lib/query/main-queries'

/**
 * React Query hook for fetching user bookings with automatic caching and state management
 *
 * Features:
 * - Automatic caching with 5-minute stale time
 * - Background refetching
 * - Deduplication of requests
 * - Built-in loading and error states
 * - Manual refetch capability
 * - Cache invalidation
 * - keepPreviousData: Shows old data while fetching new data (prevents flicker on filter change)
 *
 * @param filter - Filter bookings by status: 'all' | 'upcoming' | 'current' | 'past'
 * @param page - Page number for pagination (1-indexed)
 * @param search - Search query for filtering bookings
 * @returns Query result with bookings data, loading state, error, and utility functions
 */
export function useBookings(
  filter: BookingsFilter = 'all',
  page = 1,
  search = ''
) {
  const queryClient = useQueryClient()
  const queryParams = createBookingsQueryParams({ filter, page, search })
  const baseQueryOptions = bookingsListQueryOptions(queryParams, () =>
    getUserBookings({ ...queryParams, pageSize: BOOKINGS_PAGE_SIZE_DEFAULT })
  )

  const query = useQuery({
    ...baseQueryOptions,

    // Keep previous data visible while fetching new data (prevents flicker on filter/page change)
    placeholderData: keepPreviousData,

    // Retry configuration
    retry: 2, // Retry failed requests twice
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  })

  /**
   * Clear all bookings cache (useful after booking cancellation or other mutations)
   */
  const clearCache = () => {
    queryClient.invalidateQueries({ queryKey: ['bookings'] })
  }

  /**
   * Clear cache for a specific filter/page/search combination
   */
  const clearCacheForKey = (
    specificFilter?: BookingsFilter,
    specificPage?: number,
    specificSearch?: string
  ) => {
    queryClient.invalidateQueries({
      queryKey: bookingsQueryKey({
        filter: specificFilter ?? queryParams.filter,
        page: specificPage ?? queryParams.page,
        search: specificSearch ?? queryParams.search,
      }),
    })
  }

  return {
    // Data
    bookings: query.data?.bookings ?? [],
    pagination: query.data?.pagination ?? null,
    summary: query.data?.summary ?? null,

    // State
    loading: query.isLoading, // Initial loading (no cached data exists)
    isFetching: query.isFetching, // Loading including background refetches
    isPlaceholderData: query.isPlaceholderData, // True when showing previous data while fetching new
    error: query.error
      ? query.error instanceof Error
        ? query.error.message
        : 'Failed to fetch bookings'
      : null,

    // Actions
    refetch: query.refetch, // Manual refetch
    clearCache, // Clear all bookings cache
    clearCacheForKey, // Clear specific cache entry
  }
}
