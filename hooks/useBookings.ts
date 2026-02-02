// hooks/useBookings.ts
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { getUserBookings, Booking, BookingsSummary, Pagination } from '../lib/api/bookings'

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
  filter: 'all' | 'upcoming' | 'current' | 'past' | 'cancelled' = 'all',
  page = 1,
  search = ''
) {
  const queryClient = useQueryClient()

  const query = useQuery({
    // Query key includes all parameters that affect the data
    queryKey: ['bookings', filter, page, search],

    // Query function to fetch the data
    queryFn: () => getUserBookings({ filter, page, pageSize: 10, search }),

    // Cache configuration
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep unused data in cache for 10 minutes (formerly cacheTime)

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
    specificFilter?: string,
    specificPage?: number,
    specificSearch?: string
  ) => {
    queryClient.invalidateQueries({
      queryKey: [
        'bookings',
        specificFilter ?? filter,
        specificPage ?? page,
        specificSearch ?? search,
      ],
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
