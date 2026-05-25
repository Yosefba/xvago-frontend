'use client'

import { useQueries, useQuery } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import {
  getExplore,
  getCurrentExploreLocation,
  getExplorePlace,
  reverseExploreLocation,
  searchExploreLocations,
  type ExploreRequest,
} from '@/lib/api/explore'

export function useExplore(request: Omit<ExploreRequest, 'locale'> = {}) {
  const locale = useLocale()

  return useQuery({
    queryKey: ['explore', locale, request],
    queryFn: () => getExplore({ ...request, locale }),
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 1,
  })
}

export function useExplorePlace(
  placeId: string | undefined,
  request: Omit<ExploreRequest, 'category' | 'locale'> = {}
) {
  const locale = useLocale()

  return useQuery({
    queryKey: ['explore-place', locale, placeId, request],
    queryFn: () => getExplorePlace(placeId!, { ...request, locale }),
    enabled: Boolean(placeId),
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 1,
  })
}

export function useExplorePlacePages(
  placeId: string | undefined,
  pageCount: number,
  request: Omit<ExploreRequest, 'category' | 'locale' | 'page'> = {}
) {
  const locale = useLocale()
  const safePageCount = Math.max(1, pageCount)
  const queries = useQueries({
    queries: Array.from({ length: safePageCount }, (_, index) => {
      const page = index + 1
      return {
        queryKey: ['explore-place', locale, placeId, { ...request, page }],
        queryFn: () => getExplorePlace(placeId!, { ...request, locale, page }),
        enabled: Boolean(placeId),
        staleTime: 10 * 60 * 1000,
        gcTime: 60 * 60 * 1000,
        retry: 1,
      }
    }),
  })
  const populatedQueries = queries.filter(query => query.data)
  const firstData = populatedQueries[0]?.data
  const latestData = populatedQueries.at(-1)?.data
  const seenProducts = new Set<string>()
  const products = populatedQueries.flatMap(query =>
    (query.data?.related.products ?? []).filter(product => {
      if (seenProducts.has(product.id)) return false
      seenProducts.add(product.id)
      return true
    })
  )

  return {
    data: latestData
      ? {
          ...latestData,
          place: latestData.place ?? firstData?.place,
          related: {
            ...latestData.related,
            products,
          },
        }
      : firstData,
    isLoading: queries.some(query => query.isLoading) && !firstData,
    isFetching: queries.some(query => query.isFetching),
    error: queries.find(query => query.error)?.error,
  }
}

export function useExploreLocationSearch(query: string, limit = 6) {
  const locale = useLocale()
  const normalizedQuery = query.trim()

  return useQuery({
    queryKey: ['explore-location-search', locale, normalizedQuery, limit],
    queryFn: () => searchExploreLocations({ query: normalizedQuery, locale, limit }),
    enabled: normalizedQuery.length >= 2,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  })
}

export function useReverseExploreLocation() {
  const locale = useLocale()

  return {
    reverse: (latitude: number, longitude: number) =>
      reverseExploreLocation({ latitude, longitude, locale }),
    current: () => getCurrentExploreLocation({ locale }),
  }
}
