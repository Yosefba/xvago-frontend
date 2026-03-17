import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { useSearchParams } from 'next/navigation'
import { ParsedSearchCriteria, getFilterKeys, parseSearchParams } from '@/lib/search/params'
import { HotelFilters } from '@/lib/api/hotels'

const SEARCH_PARAMS_CHANGE_EVENT = 'xvago:search-params-change'

const buildUrl = (pathname: string, params: URLSearchParams) => {
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}

function replaceCurrentSearchParams(update: (params: URLSearchParams) => void) {
  if (typeof window === 'undefined') {
    return
  }

  const next = new URLSearchParams(window.location.search)
  update(next)

  const nextUrl = buildUrl(window.location.pathname, next)
  window.history.replaceState(window.history.state, '', `${nextUrl}${window.location.hash}`)
  window.dispatchEvent(new Event(SEARCH_PARAMS_CHANGE_EVENT))
}

function subscribeToSearchParams(onStoreChange: () => void) {
  if (typeof window === 'undefined') {
    return () => undefined
  }

  window.addEventListener('popstate', onStoreChange)
  window.addEventListener(SEARCH_PARAMS_CHANGE_EVENT, onStoreChange)

  return () => {
    window.removeEventListener('popstate', onStoreChange)
    window.removeEventListener(SEARCH_PARAMS_CHANGE_EVENT, onStoreChange)
  }
}

function getClientSearchSnapshot() {
  if (typeof window === 'undefined') {
    return ''
  }

  return window.location.search.startsWith('?')
    ? window.location.search.slice(1)
    : window.location.search
}

export function useLiveSearchParams() {
  const initialSearchParams = useSearchParams()
  const initialSnapshot = useMemo(() => initialSearchParams?.toString() ?? '', [initialSearchParams])
  const searchSnapshot = useSyncExternalStore(
    subscribeToSearchParams,
    getClientSearchSnapshot,
    () => initialSnapshot
  )

  return useMemo(() => new URLSearchParams(searchSnapshot), [searchSnapshot])
}

export function useSearchCriteria(regionId: number, regionName: string): ParsedSearchCriteria {
  const searchParams = useLiveSearchParams()

  return useMemo(
    () => parseSearchParams(searchParams, regionId, regionName),
    [regionId, regionName, searchParams]
  )
}

export function useFiltersFromUrl() {
  const searchParams = useLiveSearchParams()
  const filterKeys = useMemo(() => getFilterKeys(), [])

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
      replaceCurrentSearchParams(next => {
        if (value === undefined || value === null || value === '') {
          next.delete(key as string)
        } else {
          next.set(key as string, String(value))
        }
      })
    },
    []
  )

  const clearFilters = useCallback(() => {
    replaceCurrentSearchParams(next => {
      filterKeys.forEach(key => next.delete(key))
    })
  }, [filterKeys])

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
