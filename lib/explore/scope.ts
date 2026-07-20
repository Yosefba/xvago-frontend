import type { ExploreLocationSearchResult, ExploreScopeType } from '@/lib/api/explore'

export interface ExploreScopePreference {
  city?: string
  country: string
  displayName?: string
  locationId?: string
}

export interface ExploreScopeSnapshot {
  scope?: ExploreScopePreference
}

export interface ThingsToDoDestinationScope {
  query?: string
  name?: string
  city?: string
  countryCode?: string
  countryName?: string
  scopeType?: ExploreScopeType
}

export function isExploreScopePreference(value: unknown): value is ExploreScopePreference {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<ExploreScopePreference>
  return typeof record.country === 'string' && record.country.length > 0
}

export function locationToScope(location: ExploreLocationSearchResult): ExploreScopePreference {
  return {
    city: location.kind === 'city' ? location.name : undefined,
    country: location.countryCode,
    displayName: location.displayName,
    locationId: location.id,
  }
}

export function destinationToScope(destination: ThingsToDoDestinationScope): ExploreScopePreference | null {
  const country = destination.countryCode?.trim().toUpperCase()
  if (!country) return null

  return {
    city: destination.city?.trim() || undefined,
    country,
    displayName: destination.name?.trim() || destination.query?.trim() || undefined,
  }
}

export function scopeToRequestParams(scope?: ExploreScopePreference): {
  scopeType?: ExploreScopeType
  city?: string
  country?: string
} {
  if (!scope?.country) {
    return {}
  }

  if (scope.city) {
    return {
      scopeType: 'city',
      city: scope.city,
      country: scope.country,
    }
  }

  return {
    scopeType: 'country',
    country: scope.country,
  }
}
