import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useMemo, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { useLocale } from 'next-intl'
import { fetchAvailableFilters, getHotelsPage, searchHotels } from '@/lib/search/api'
import { parseSearchParams } from '@/lib/search/params'
import { AvailableFilters, SearchResultDto } from '@/lib/api/hotels'

type UseInfiniteHotelSearchArgs = {
  regionId: number
  regionName: string
  initialData?: SearchResultDto
}

const buildInitialInfiniteData = (initialData?: SearchResultDto) =>
  initialData
    ? {
        pages: [initialData],
        pageParams: [{ page: 1, searchId: initialData.searchId }],
      }
    : undefined

export function useInfiniteHotelSearch({
  regionId,
  regionName,
  initialData,
}: UseInfiniteHotelSearchArgs) {
  const locale = useLocale()
  const searchParams = useSearchParams()
  const criteria = useMemo(
    () => parseSearchParams(searchParams, regionId, regionName),
    [regionId, regionName, searchParams]
  )

  // Separate base search params (dates, guests, region) from filters
  // This allows filter changes to reuse the same searchId instead of re-running the entire search
  const baseSearchKey = useMemo(
    () => ({
      regionId: criteria.regionId,
      regionName: criteria.regionName,
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      guests: criteria.guests,
    }),
    [criteria.regionId, criteria.regionName, criteria.checkIn, criteria.checkOut, criteria.guests]
  )

  // Track the searchId so we can reuse it when only filters change
  const searchIdRef = useRef<string | undefined>(initialData?.searchId)

  return useInfiniteQuery({
    // Key includes base search params + filters separately
    // When only filters change, we refetch with same searchId (fast)
    // When dates/guests/region change, we get a new searchId (necessary)
    queryKey: ['hotel-search', baseSearchKey, criteria.filters],
    initialPageParam: { page: 1, searchId: initialData?.searchId },
    initialData: buildInitialInfiniteData(initialData),
    queryFn: async ({ pageParam, queryKey }) => {
      const filters = queryKey[2] as typeof criteria.filters

      // First page logic
      if (pageParam.page === 1) {
        // If we have an existing searchId and only filters changed, reuse it
        const existingSearchId = searchIdRef.current
        const hasFilters = Object.keys(filters).length > 0

        if (existingSearchId && hasFilters) {
          // Fast path: just apply filters to existing search
          const result = await getHotelsPage(existingSearchId, 1, filters, locale)
          // Update pageParams with the existing searchId for subsequent pages
          return { ...result, searchId: existingSearchId }
        }

        // No existing searchId or no filters - do full search
        const result = await searchHotels(criteria, locale)
        searchIdRef.current = result.searchId
        return result
      }

      // Pagination: use searchId from pageParam
      if (!pageParam.searchId) {
        throw new Error('Missing search id for pagination')
      }

      return getHotelsPage(pageParam.searchId, pageParam.page, filters, locale)
    },
    getNextPageParam: lastPage => {
      // Update our ref with the latest searchId
      searchIdRef.current = lastPage.searchId

      return lastPage.pagination.page < lastPage.pagination.totalPages
        ? { page: lastPage.pagination.page + 1, searchId: lastPage.searchId }
        : undefined
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useAvailableFilters(searchId?: string) {
  return useQuery<AvailableFilters | null>({
    queryKey: ['hotel-search', searchId, 'filters'],
    queryFn: () => fetchAvailableFilters(searchId),
    enabled: Boolean(searchId),
    staleTime: 5 * 60 * 1000,
  })
}
