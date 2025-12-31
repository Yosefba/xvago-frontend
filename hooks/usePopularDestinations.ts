'use client'

import { useQuery } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import {
  getPopularDestinations,
  type Destination,
  type PopularDestinationsResponse,
} from '@/lib/api/destinations'

// Re-export types for consumers
export type { Destination, PopularDestinationsResponse }

/**
 * React Query hook for fetching popular destinations
 *
 * Features:
 * - Automatic locale detection from next-intl
 * - 1-hour cache (API caches aggressively on backend)
 * - Handles loading and error states
 *
 * @returns Query result with destinations data, loading state, and error
 */
export function usePopularDestinations() {
  const locale = useLocale()

  const query = useQuery({
    queryKey: ['popular-destinations', locale],
    queryFn: getPopularDestinations,
    staleTime: 60 * 60 * 1000, // 1 hour - backend caches aggressively
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000),
  })

  return {
    data: query.data ?? null,
    country: query.data?.country ?? null,
    domesticDestinations: query.data?.domesticDestinations ?? [],
    internationalDestinations: query.data?.internationalDestinations ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error
      ? query.error instanceof Error
        ? query.error.message
        : 'Failed to fetch destinations'
      : null,
    refetch: query.refetch,
  }
}
