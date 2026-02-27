import { useCallback, useEffect, useMemo, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ParsedSearchCriteria, getFilterKeys, parseSearchParams } from '@/lib/search/params'
import { HotelFilters } from '@/lib/api/hotels'

const buildUrl = (pathname: string, params: URLSearchParams) => {
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}

export function useSearchCriteria(regionId: number, regionName: string): ParsedSearchCriteria {
  const searchParams = useSearchParams()

  return useMemo(
    () => parseSearchParams(searchParams, regionId, regionName),
    [regionId, regionName, searchParams]
  )
}

export function useFiltersFromUrl() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const filterKeys = useMemo(() => getFilterKeys(), [])
  const searchParamsRef = useRef(searchParams)

  useEffect(() => {
    searchParamsRef.current = searchParams
  }, [searchParams])

  const filters = useMemo(() => {
    const current = Object.fromEntries(searchParams?.entries() ?? [])
    const filtered: HotelFilters = {}

    filterKeys.forEach(key => {
      const value = current[key]
      if (value !== undefined && value !== null && value !== '') {
        filtered[key as keyof HotelFilters] = value
      }
    })

    return filtered
  }, [filterKeys, searchParams])

  const updateFilter = useCallback(
    <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => {
      const next = new URLSearchParams(searchParamsRef.current ?? undefined)

      if (value === undefined || value === null || value === '') {
        next.delete(key as string)
      } else {
        next.set(key as string, String(value))
      }

      router.replace(buildUrl(pathname, next), { scroll: false })
    },
    [pathname, router]
  )

  const clearFilters = useCallback(() => {
    const next = new URLSearchParams(searchParamsRef.current ?? undefined)
    filterKeys.forEach(key => next.delete(key))
    router.replace(buildUrl(pathname, next), { scroll: false })
  }, [filterKeys, pathname, router])

  const hasFilters = useMemo(() => Object.keys(filters).length > 0, [filters])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.kind) count++
    if (filters.minStarRating || filters.maxStarRating) count++
    if (filters.minPrice || filters.maxPrice) count++
    if (filters.freeCancellation === 'true') count++
    if (filters.mealPlans) count += filters.mealPlans.split(',').filter(Boolean).length
    if (filters.features) count += filters.features.split(',').filter(Boolean).length
    if (filters.maxDistanceToCenter) count++
    if (filters.hotelName) count++
    return count
  }, [filters])

  return {
    filters,
    updateFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
  }
}
