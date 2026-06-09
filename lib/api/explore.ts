import { http } from './client'
import { unwrapApiData } from './unwrapApiData'

export type ExploreCategory = 'things_to_do'
export type ExploreScopeType = 'city' | 'country' | 'global'
export type ExploreProvider = 'viator' | 'google_places' | 'manual'
export type ExplorePlaceKind = 'city' | 'region' | 'attraction' | 'landmark' | 'museum' | 'monument' | 'poi'
export type ExploreRelatedItemKind = 'bookable_product' | 'stay' | 'restaurant' | 'event' | 'guide'

export interface ExploreScope {
  type: ExploreScopeType
  key: string
  city?: string
  country?: string
}

export interface ExploreImage {
  url: string
  source: string
  alt?: string
  attribution?: string
  width?: number
  height?: number
}

export interface ExploreLocationSearchResult {
  id: string
  name: string
  displayName: string
  countryCode: string
  countryName: string
  regionName?: string
  kind: 'city' | 'region'
  latitude?: number
  longitude?: number
  image?: ExploreImage | null
}

export interface ExploreLocationSearchResponse {
  query: string
  locale: string
  results: ExploreLocationSearchResult[]
}

export interface ExploreRelatedItem {
  id: string
  provider: ExploreProvider
  itemKind: ExploreRelatedItemKind
  category: ExploreCategory
  title: string
  subtitle?: string
  image?: ExploreImage | null
  images?: ExploreImage[]
  actionUrl?: string
  priceFrom?: number
  currencyCode?: string
  rating?: number
  reviewCount?: number
  attribution?: string
}

export interface ExploreAttraction {
  id: string
  placeId: string
  kind: ExplorePlaceKind
  category: ExploreCategory
  title: string
  subtitle?: string
  locationLabel?: string
  latitude?: number
  longitude?: number
  image?: ExploreImage | null
  images?: ExploreImage[]
  productCount: number
  productPreview: ExploreRelatedItem[]
  lowestPrice?: number
  currencyCode?: string
  rating?: number
  reviewCount?: number
  reviewSources?: ExploreAttractionReviewSource[]
  details?: ExploreAttractionDetails
  sourceProviders: ExploreProvider[]
}

export interface ExploreAttractionReviewSource {
  provider: string
  rating?: number
  reviewCount: number
  url?: string
}

export interface ExploreAttractionDetails {
  addressLines?: string[]
  websiteUrl?: string
  phone?: string
  openingHours?: {
    summary?: string
    lines: string[]
  }
  admissionRequired?: boolean
  directionsUrl?: string
}

export interface ExploreResponse {
  category: ExploreCategory
  scopeRequested: ExploreScope
  scopeUsed: ExploreScope
  fallbackLevel: number
  stale: boolean
  effectiveLocale: string
  effectiveCurrency: string
  providerSummary: {
    viatorAttractions: number
    viatorProducts: number
    externalPois: number
    providerErrors: string[]
  }
  pagination: {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
  groups: {
    things_to_do: ExploreAttraction[]
  }
}

export type ExploreSectionPagination = ExploreResponse['pagination']

export interface ExplorePlaceDetailResponse {
  place: ExploreAttraction
  related: {
    products: ExploreRelatedItem[]
    stays: ExploreRelatedItem[]
    restaurants: ExploreRelatedItem[]
    events: ExploreRelatedItem[]
    guides: ExploreRelatedItem[]
  }
  pagination: {
    products: ExploreSectionPagination
  }
  effectiveLocale: string
  effectiveCurrency: string
  stale: boolean
}

export interface ExploreRequest {
  category?: ExploreCategory
  scopeType?: ExploreScopeType
  city?: string
  country?: string
  locale?: string
  currency?: string
  limit?: number
  page?: number
  pageSize?: number
}

export async function getExplore(request: ExploreRequest = {}): Promise<ExploreResponse> {
  const { data } = await http.get<ExploreResponse>('/explore', {
    params: {
      category: request.category ?? 'things_to_do',
      scopeType: request.scopeType,
      city: request.city,
      country: request.country,
      locale: request.locale,
      currency: request.currency,
      limit: request.limit,
      page: request.page,
      pageSize: request.pageSize,
    },
  })
  return unwrapApiData(data)
}

export async function getExplorePlace(
  placeId: string,
  request: Omit<ExploreRequest, 'category'> = {}
): Promise<ExplorePlaceDetailResponse> {
  const { data } = await http.get<ExplorePlaceDetailResponse>(`/explore/places/${placeId}`, {
    params: {
      scopeType: request.scopeType,
      city: request.city,
      country: request.country,
      locale: request.locale,
      currency: request.currency,
      page: request.page,
      pageSize: request.pageSize,
    },
  })
  return unwrapApiData(data)
}

export async function searchExploreLocations(request: {
  query: string
  locale?: string
  limit?: number
}): Promise<ExploreLocationSearchResponse> {
  const { data } = await http.get<ExploreLocationSearchResponse>('/explore/locations/search', {
    params: {
      q: request.query,
      locale: request.locale,
      limit: request.limit,
    },
  })
  return unwrapApiData(data)
}

export async function reverseExploreLocation(request: {
  latitude: number
  longitude: number
  locale?: string
}): Promise<{ location: ExploreLocationSearchResult }> {
  const { data } = await http.get<{ location: ExploreLocationSearchResult }>('/explore/locations/reverse', {
    params: {
      latitude: request.latitude,
      longitude: request.longitude,
      locale: request.locale,
    },
  })
  return unwrapApiData(data)
}

export async function getCurrentExploreLocation(request: {
  locale?: string
} = {}): Promise<{ location: ExploreLocationSearchResult }> {
  const { data } = await http.get<{ location: ExploreLocationSearchResult }>('/explore/locations/current', {
    params: {
      locale: request.locale,
    },
  })
  return unwrapApiData(data)
}
