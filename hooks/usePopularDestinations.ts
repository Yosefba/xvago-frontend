'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import {
  getPopularDestinations,
  type Destination,
  type PopularDestinationsResponse,
} from '@/lib/api/destinations'
import { getLocalizedCountryName } from '@/i18n/shared'

// Re-export types for consumers
export type { Destination, PopularDestinationsResponse }

/**
 * React Query hook for fetching popular destinations
 *
 * Features:
 * - Automatic locale detection from next-intl
 * - Localized country names using Intl.DisplayNames
 * - 1-hour cache (API caches aggressively on backend)
 * - Handles loading and error states
 *
 * @returns Query result with destinations data, loading state, and error
 */
export function usePopularDestinations(
  initialData: PopularDestinationsResponse | null = null,
  countryCode?: string
) {
  const locale = useLocale()
  const normalizedCountry = countryCode?.trim().toUpperCase() || undefined

  const query = useQuery({
    queryKey: ['popular-destinations', locale, normalizedCountry ?? 'geo'],
    queryFn: () => getPopularDestinations(locale, normalizedCountry),
    initialData: initialData ?? undefined,
    staleTime: 60 * 60 * 1000, // 1 hour - backend caches aggressively
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000),
  })

  // Convert ISO country code to localized country name
  const localizedCountry = useMemo(
    () => getLocalizedCountryName(query.data?.country, locale),
    [query.data?.country, locale]
  )

  return {
    data: query.data ?? null,
    country: localizedCountry,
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
