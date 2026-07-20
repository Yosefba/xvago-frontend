import type { ExploreLocationSearchResult } from '@/lib/api/explore'

const EXPLORE_RECENT_LOCATIONS_KEY = 'xvago_explore_recent_locations'
const MAX_RECENT_EXPLORE_LOCATIONS = 5

export function readRecentExploreLocations(): ExploreLocationSearchResult[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(EXPLORE_RECENT_LOCATIONS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter(isExploreLocationSearchResult).slice(0, MAX_RECENT_EXPLORE_LOCATIONS)
      : []
  } catch {
    return []
  }
}

export function writeRecentExploreLocation(location: ExploreLocationSearchResult) {
  if (typeof window === 'undefined') return
  const next = [
    location,
    ...readRecentExploreLocations().filter(item => item.id !== location.id),
  ].slice(0, MAX_RECENT_EXPLORE_LOCATIONS)
  window.localStorage.setItem(EXPLORE_RECENT_LOCATIONS_KEY, JSON.stringify(next))
}

function isExploreLocationSearchResult(value: unknown): value is ExploreLocationSearchResult {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<ExploreLocationSearchResult>
  return (
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.displayName === 'string' &&
    typeof record.countryCode === 'string' &&
    typeof record.countryName === 'string' &&
    (record.kind === 'city' || record.kind === 'region')
  )
}
