import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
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
import { useCurrencyStore } from '@/lib/stores/currency-store'
import { useLiveSearchParams } from '@/lib/hooks/use-search-params'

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
  const searchParams = useLiveSearchParams()
  const currencyRevision = useCurrencyStore(state => state.currencyRevision)
  const applyResolvedCurrency = useCurrencyStore(state => state.applyResolvedCurrency)
  const criteria = useMemo(
    () => parseSearchParams(searchParams, regionId, regionName),
    [regionId, regionName, searchParams]
  )
  const criteriaSignature = useMemo(() => JSON.stringify(criteria), [criteria])
  const [hydrationSnapshot] = useState(() => ({
    criteriaSignature,
    currencyRevision,
  }))
  const shouldUseInitialData = Boolean(
    initialData &&
      hydrationSnapshot.criteriaSignature === criteriaSignature &&
      hydrationSnapshot.currencyRevision === currencyRevision
  )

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

  const searchIdRef = useRef<string | undefined>(shouldUseInitialData ? initialData?.searchId : undefined)
  const searchIdContextRef = useRef(baseSearchSignature)
  const prevBaseSearchSignatureRef = useRef(baseSearchSignature)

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
    queryKey: ['hotel-search', baseSearchKey, criteria.filters],
    initialPageParam: { page: 1, searchId: shouldUseInitialData ? initialData?.searchId : undefined },
    initialData: shouldUseInitialData ? buildInitialInfiniteData(initialData) : undefined,
    queryFn: async ({ pageParam, queryKey, signal }) => {
      const filters = queryKey[2] as typeof criteria.filters
      const nextFilters = Object.keys(filters).length > 0 ? filters : undefined

      if (pageParam.page === 1) {
        const existingSearchId = searchIdRef.current
        const canReuseExistingSearch = searchIdContextRef.current === baseSearchSignature

        if (existingSearchId && canReuseExistingSearch) {
          const result = await getHotelsPage(existingSearchId, 1, nextFilters, locale, signal)
          return { ...result, searchId: existingSearchId }
        }

        const result = await searchHotels(criteria, locale, signal)
        searchIdRef.current = result.searchId
        searchIdContextRef.current = baseSearchSignature
        return result
      }

      if (!pageParam.searchId) {
        throw new Error('Missing search id for pagination')
      }

      return getHotelsPage(pageParam.searchId, pageParam.page, nextFilters, locale, signal)
    },
    getNextPageParam: lastPage => {
      searchIdRef.current = lastPage.searchId
      searchIdContextRef.current = baseSearchSignature

      return lastPage.pagination.page < lastPage.pagination.totalPages
        ? { page: lastPage.pagination.page + 1, searchId: lastPage.searchId }
        : undefined
    },
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })

  const lastEffectiveCurrency = query.data?.pages.at(-1)?.effectiveCurrency
  useEffect(() => {
    applyResolvedCurrency(lastEffectiveCurrency)
  }, [applyResolvedCurrency, lastEffectiveCurrency])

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
  const searchParams = useLiveSearchParams()
  const currencyRevision = useCurrencyStore(state => state.currencyRevision)
  const applyResolvedCurrency = useCurrencyStore(state => state.applyResolvedCurrency)
  const criteria = useMemo(
    () => parseDestinationSearchParams(searchParams, destinationId, destinationName),
    [destinationId, destinationName, searchParams]
  )
  const criteriaSignature = useMemo(() => JSON.stringify(criteria), [criteria])
  const [hydrationSnapshot] = useState(() => ({
    criteriaSignature,
    currencyRevision,
  }))
  const shouldUseInitialData = Boolean(
    initialData &&
      hydrationSnapshot.criteriaSignature === criteriaSignature &&
      hydrationSnapshot.currencyRevision === currencyRevision
  )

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

  const searchIdRef = useRef<string | undefined>(shouldUseInitialData ? initialData?.searchId : undefined)
  const searchIdContextRef = useRef(baseSearchSignature)
  const prevBaseSearchSignatureRef = useRef(baseSearchSignature)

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
      const nextFilters = Object.keys(filters).length > 0 ? filters : undefined

      if (pageParam.page === 1) {
        const existingSearchId = searchIdRef.current
        const canReuseExistingSearch = searchIdContextRef.current === baseSearchSignature

        if (existingSearchId && canReuseExistingSearch) {
          const result = await getDestinationSearchPage(
            existingSearchId,
            1,
            20,
            nextFilters,
            locale,
            signal
          )
          return { ...result, searchId: existingSearchId }
        }

        const result = await searchDestinationHotels(criteria, locale, signal)
        searchIdRef.current = result.searchId
        searchIdContextRef.current = baseSearchSignature
        return result
      }

      if (!pageParam.searchId) {
        throw new Error('Missing search id for pagination')
      }

      return getDestinationSearchPage(pageParam.searchId, pageParam.page, 20, nextFilters, locale, signal)
    },
    getNextPageParam: lastPage => {
      searchIdRef.current = lastPage.searchId
      searchIdContextRef.current = baseSearchSignature

      return lastPage.pagination.page < lastPage.pagination.totalPages
        ? { page: lastPage.pagination.page + 1, searchId: lastPage.searchId }
        : undefined
    },
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })

  const lastEffectiveCurrency = query.data?.pages.at(-1)?.effectiveCurrency
  useEffect(() => {
    applyResolvedCurrency(lastEffectiveCurrency)
  }, [applyResolvedCurrency, lastEffectiveCurrency])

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
