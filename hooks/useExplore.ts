'use client'

import { useQuery } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import { getExplore, getExplorePlace, type ExploreRequest } from '@/lib/api/explore'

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
