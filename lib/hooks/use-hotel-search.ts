import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useLocale } from 'next-intl'
import {
  fetchAvailableFilters,
  getHotelsPage,
  searchHotels,
  searchDestinationHotels,
} from '@/lib/search/api'
import { parseSearchParams, parseDestinationSearchParams } from '@/lib/search/params'
import { getDestinationSearchPage } from '@/lib/api/destinations'
import type { AvailableFilters, SearchResultDto } from '@/lib/api/hotels'
import { useAdoptCurrencyResolution } from '@/lib/hooks/use-adopt-currency-resolution'
import { useCurrencyStore } from '@/lib/stores/currency-store'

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
  const currencyRevision = useCurrencyStore(state => state.currencyRevision)
  const selectedCurrency = useCurrencyStore(state => state.selectedCurrency)
  const criteria = useMemo(
    () => parseSearchParams(searchParams, regionId, regionName),
    [regionId, regionName, searchParams]
  )
  const criteriaSignature = useMemo(() => JSON.stringify(criteria), [criteria])
  // Freeze the SSR hydration context at mount so manual currency/filter updates
  // do not keep reusing stale server-provided initialData.
  const [hydrationSnapshot] = useState(() => ({
    criteriaSignature,
    currencyRevision,
  }))
  const shouldUseInitialData = Boolean(
    initialData &&
      hydrationSnapshot.criteriaSignature === criteriaSignature &&
      hydrationSnapshot.currencyRevision === currencyRevision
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
      currencyRevision,
    }),
    [
      criteria.regionId,
      criteria.regionName,
      criteria.checkIn,
      criteria.checkOut,
      criteria.guests,
      currencyRevision,
    ]
  )

  const baseSearchSignature = useMemo(() => JSON.stringify(baseSearchKey), [baseSearchKey])

  // Track the searchId so we can reuse it when only filters change
  const searchIdRef = useRef<string | undefined>(shouldUseInitialData ? initialData?.searchId : undefined)
  const searchIdContextRef = useRef(baseSearchSignature)
  const prevBaseSearchSignatureRef = useRef(baseSearchSignature)

  // Manual currency changes/date/guest/destination changes must trigger a fresh search context.
  useEffect(() => {
    if (prevBaseSearchSignatureRef.current === baseSearchSignature) return
    prevBaseSearchSignatureRef.current = baseSearchSignature
    searchIdRef.current = undefined
    searchIdContextRef.current = baseSearchSignature
  }, [baseSearchSignature])

  useEffect(() => {
    if (!shouldUseInitialData) return
    searchIdRef.current = initialData?.searchId
    searchIdContextRef.current = baseSearchSignature
  }, [baseSearchSignature, initialData?.searchId, shouldUseInitialData])

  const query = useInfiniteQuery({
    // Key includes base search params + filters separately
    // When only filters change, we refetch with same searchId (fast)
    // When dates/guests/region change, we get a new searchId (necessary)
    queryKey: ['hotel-search', baseSearchKey, criteria.filters],
    initialPageParam: { page: 1, searchId: shouldUseInitialData ? initialData?.searchId : undefined },
    initialData: shouldUseInitialData ? buildInitialInfiniteData(initialData) : undefined,
    queryFn: async ({ pageParam, queryKey, signal }) => {
      const filters = queryKey[2] as typeof criteria.filters

      // First page logic
      if (pageParam.page === 1) {
        // If we have an existing searchId and only filters changed, reuse it
        const existingSearchId = searchIdRef.current
        const hasFilters = Object.keys(filters).length > 0
        const canReuseExistingSearch = searchIdContextRef.current === baseSearchSignature

        if (existingSearchId && hasFilters && canReuseExistingSearch) {
          // Fast path: just apply filters to existing search
          const result = await getHotelsPage(existingSearchId, 1, filters, locale, selectedCurrency, signal)
          // Update pageParams with the existing searchId for subsequent pages
          return { ...result, searchId: existingSearchId }
        }

        // No existing searchId or no filters - do full search
        const result = await searchHotels(criteria, locale, selectedCurrency, signal)
        searchIdRef.current = result.searchId
        searchIdContextRef.current = baseSearchSignature
        return result
      }

      // Pagination: use searchId from pageParam
      if (!pageParam.searchId) {
        throw new Error('Missing search id for pagination')
      }

      return getHotelsPage(pageParam.searchId, pageParam.page, filters, locale, selectedCurrency, signal)
    },
    getNextPageParam: lastPage => {
      // Update our ref with the latest searchId
      searchIdRef.current = lastPage.searchId
      searchIdContextRef.current = baseSearchSignature

      return lastPage.pagination.page < lastPage.pagination.totalPages
        ? { page: lastPage.pagination.page + 1, searchId: lastPage.searchId }
        : undefined
    },
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })

  const firstPage = query.data?.pages?.[0]
  useAdoptCurrencyResolution({
    effectiveCurrency: firstPage?.effectiveCurrency,
    currencySource: firstPage?.currencySource,
  })

  return query
}

type UseInfiniteDestinationSearchArgs = {
  destinationId: string
  destinationName: string
  initialData?: SearchResultDto
}

export function useInfiniteDestinationSearch({
  destinationId,
  destinationName,
  initialData,
}: UseInfiniteDestinationSearchArgs) {
  const locale = useLocale()
  const searchParams = useSearchParams()
  const currencyRevision = useCurrencyStore(state => state.currencyRevision)
  const selectedCurrency = useCurrencyStore(state => state.selectedCurrency)
  const criteria = useMemo(
    () => parseDestinationSearchParams(searchParams, destinationId, destinationName),
    [destinationId, destinationName, searchParams]
  )
  const criteriaSignature = useMemo(() => JSON.stringify(criteria), [criteria])
  // Freeze the SSR hydration context at mount so manual currency/filter updates
  // do not keep reusing stale server-provided initialData.
  const [hydrationSnapshot] = useState(() => ({
    criteriaSignature,
    currencyRevision,
  }))
  const shouldUseInitialData = Boolean(
    initialData &&
      hydrationSnapshot.criteriaSignature === criteriaSignature &&
      hydrationSnapshot.currencyRevision === currencyRevision
  )

  // Separate base search params (dates, guests, destination) from filters
  const baseSearchKey = useMemo(
    () => ({
      destinationId: criteria.destinationId,
      destinationName: criteria.destinationName,
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      guests: criteria.guests,
      currencyRevision,
    }),
    [
      criteria.destinationId,
      criteria.destinationName,
      criteria.checkIn,
      criteria.checkOut,
      criteria.guests,
      currencyRevision,
    ]
  )

  const baseSearchSignature = useMemo(() => JSON.stringify(baseSearchKey), [baseSearchKey])

  // Track the searchId so we can reuse it when only filters change
  const searchIdRef = useRef<string | undefined>(shouldUseInitialData ? initialData?.searchId : undefined)
  const searchIdContextRef = useRef(baseSearchSignature)
  const prevBaseSearchSignatureRef = useRef(baseSearchSignature)

  // Manual currency changes/date/guest/destination changes must trigger a fresh search context.
  useEffect(() => {
    if (prevBaseSearchSignatureRef.current === baseSearchSignature) return
    prevBaseSearchSignatureRef.current = baseSearchSignature
    searchIdRef.current = undefined
    searchIdContextRef.current = baseSearchSignature
  }, [baseSearchSignature])

  useEffect(() => {
    if (!shouldUseInitialData) return
    searchIdRef.current = initialData?.searchId
    searchIdContextRef.current = baseSearchSignature
  }, [baseSearchSignature, initialData?.searchId, shouldUseInitialData])

  const query = useInfiniteQuery({
    queryKey: ['destination-search', baseSearchKey, criteria.filters],
    initialPageParam: { page: 1, searchId: shouldUseInitialData ? initialData?.searchId : undefined },
    initialData: shouldUseInitialData ? buildInitialInfiniteData(initialData) : undefined,
    queryFn: async ({ pageParam, queryKey, signal }) => {
      const filters = queryKey[2] as typeof criteria.filters

      // First page logic
      if (pageParam.page === 1) {
        // If we have an existing searchId and only filters changed, reuse it
        const existingSearchId = searchIdRef.current
        const hasFilters = Object.keys(filters).length > 0
        const canReuseExistingSearch = searchIdContextRef.current === baseSearchSignature

        if (existingSearchId && hasFilters && canReuseExistingSearch) {
          // Fast path: just apply filters to existing search
          const result = await getDestinationSearchPage(existingSearchId, 1, 20, filters, locale, selectedCurrency, signal)
          return { ...result, searchId: existingSearchId }
        }

        // No existing searchId or no filters - do full search
        const result = await searchDestinationHotels(criteria, locale, selectedCurrency, signal)
        searchIdRef.current = result.searchId
        searchIdContextRef.current = baseSearchSignature
        return result
      }

      // Pagination: use searchId from pageParam
      if (!pageParam.searchId) {
        throw new Error('Missing search id for pagination')
      }

      return getDestinationSearchPage(pageParam.searchId, pageParam.page, 20, filters, locale, selectedCurrency, signal)
    },
    getNextPageParam: lastPage => {
      // Update our ref with the latest searchId
      searchIdRef.current = lastPage.searchId
      searchIdContextRef.current = baseSearchSignature

      return lastPage.pagination.page < lastPage.pagination.totalPages
        ? { page: lastPage.pagination.page + 1, searchId: lastPage.searchId }
        : undefined
    },
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })

  const firstPage = query.data?.pages?.[0]
  useAdoptCurrencyResolution({
    effectiveCurrency: firstPage?.effectiveCurrency,
    currencySource: firstPage?.currencySource,
  })

  return query
}

export function useAvailableFilters(searchId?: string) {
  return useQuery<AvailableFilters | null>({
    queryKey: ['hotel-search', searchId, 'filters'],
    queryFn: ({ signal }) => fetchAvailableFilters(searchId, signal),
    enabled: Boolean(searchId),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  })
}
