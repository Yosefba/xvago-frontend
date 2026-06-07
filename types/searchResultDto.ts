import { RoomOccupancyConfig } from './general'

export type HotelIdentifier = string | number

export interface HotelFilters {
  hotelName?: string
  kind?: string
  minStarRating?: string
  maxStarRating?: string
  starRatings?: string
  minPrice?: string
  maxPrice?: string
  freeCancellation?: string
  mealPlans?: string
  features?: string
  maxDistanceToCenter?: string
}

export interface FilterItem {
  key: string
  label: string
  subItems?: FilterItem[]
}

export interface AvailableFilters {
  kinds: { key: string; label: string }[]
  starRatings: number[]
  priceRange: {
    min: number
    max: number
  }
  mealPlans: { key: string; label: string }[]
  features: FilterItem[]
}

export interface SearchResultDto {
  total: number
  hotels: HotelDto[]

  pagination: {
    page: number
    pageSize: number
    totalPages: number
  }

  searchId: string

  appliedFilters?: {
    kind?: string[]
    starRating?: { min: number; max: number }
    priceRange?: { min: number; max: number }
    freeCancellation?: boolean
    mealPlans?: string[]
    features?: string[]
    hasFilters: boolean
    activeFilterCount: number
  }

  warning?: string
  effectiveCurrency?: string
  currencySource?: string
  nameMatch?: HotelSearchNameMatch
}

export type HotelNameMatchReason = 'exact' | 'phrase' | 'tokens' | 'fuzzy' | 'none'

export interface HotelNameMatch {
  requestedName: string
  score: number
  isGoodMatch: boolean
  isBestMatch: boolean
  reason: HotelNameMatchReason
}

export interface HotelSearchNameMatch {
  requestedName: string
  outcome: 'good_match_found' | 'no_good_match'
  bestMatchHotelId?: string
  bestMatchName?: string
  bestMatchScore?: number
  goodMatchCount: number
  threshold: number
}

export interface SearchResultChatDto {
  metadata: {
    component: 'hotel_search_results' | 'travel_artifact'
    text: string
    checkIn?: string
    checkOut?: string
    check_in?: string
    check_out?: string
    destination: string
    coordinates?: { latitude?: number; longitude?: number }
    radius?: number
    currency?: string
    guests: RoomOccupancyConfig
    numberOfNights: number
    numberOfGuests: number
    summary: string
    hotel_name?: string
    destinationPhoto?: {
      previewURL: string
      webformatURL: string
      largeImageURL: string
    }
    appliedFilters?: {
      starRatings?: number[]
      priceRange?: { min?: number; max?: number }
      freeCancellation?: boolean
      mealPlans?: string[]
      features?: string[]
    }
  }
  data: SearchResultDto | null
}

export interface TravelArtifactAction {
  method: 'GET' | 'POST'
  endpoint: string
  body?: Record<string, unknown>
}

export interface TravelArtifactBase {
  kind: string
  version?: number
  id?: string
  status?: string
  title?: string
  createdAt?: string
  expiresAt?: string
}

export interface HotelSearchTravelArtifact extends TravelArtifactBase {
  kind: 'hotel_search'
  version: number
  id: string
  criteria: {
    destination?: {
      query?: string
      name?: string
      coordinates?: { latitude?: number; longitude?: number }
    }
    radius?: number
    checkIn?: string
    checkOut?: string
    guests?: RoomOccupancyConfig
    currency?: string
    residency?: string
    locale?: string
    hotelName?: string
    includeUnavailable?: boolean
    filters?: HotelFilters
  }
  results: {
    total: number
    page: number
    pageSize: number
    totalPages: number
    hotels: HotelDto[]
    nameMatch?: HotelSearchNameMatch
  }
  actions?: {
    getPage?: TravelArtifactAction
    refetch?: TravelArtifactAction
    updateSearch?: {
      editable?: string[]
    }
  }
}

export type TravelArtifactHotelSearch = HotelSearchTravelArtifact

export interface TravelArtifactImage {
  url: string
  source: string
  alt?: string
  attribution?: string
  width?: number
  height?: number
}

export interface ThingsToDoArtifactAttraction {
  id: string
  placeId: string
  title: string
  kind: string
  subtitle?: string
  locationLabel?: string
  image?: TravelArtifactImage | null
  rating?: number
  reviewCount?: number
  lowestPrice?: number
  currencyCode?: string
  productCount?: number
}

export interface ThingsToDoTravelArtifact extends TravelArtifactBase {
  kind: 'things_to_do'
  version: number
  id: string
  title: string
  summary: string
  criteria: {
    destination: {
      query: string
      name: string
      city?: string
      countryCode?: string
      countryName?: string
      scopeType: 'city' | 'country' | 'global'
      latitude?: number
      longitude?: number
    }
    category: 'things_to_do'
    locale: string
    currency: string
    limit: number
  }
  results: {
    total: number
    page: number
    pageSize: number
    totalPages: number
    attractions: ThingsToDoArtifactAttraction[]
    providerWarnings: string[]
    fallbackLevel: number
  }
  actions?: {
    openExplore?: {
      method: 'GET'
      href: string
    }
  }
}

export interface UnknownTravelArtifact extends TravelArtifactBase {
  [key: string]: unknown
}

export type TravelArtifact = HotelSearchTravelArtifact | ThingsToDoTravelArtifact | UnknownTravelArtifact

export interface TravelArtifactMessageContent<TArtifact extends TravelArtifact = TravelArtifact> {
  component: 'travel_artifact'
  text?: string
  summary?: string
  artifact: TArtifact
}

export interface HotelDto {
  id: string
  hotelId: string
  supplierCode: string
  supplierHotelId: string
  availabilityStatus?: 'available' | 'no_rates'
  name?: string
  kind?: string
  city?: string
  countryCode?: string
  location?: { latitude?: number; longitude?: number }
  minRate?: { amount: number; currency: string }
  rooms: RoomOffer[]
  mainImageUrl?: string
  images: string[]
  starRating?: number
  reviewRating?: number
  reviewCount?: number
  freeCancellation?: boolean
  address?: string
  distanceToCenter?: number
  metadataFreshness?: {
    detailState: 'brief_only' | 'details_available'
    briefFetchedAt?: string
    detailsFetchedAt?: string
    lastSeenAt?: string
    stale: boolean
  }
  nameMatch?: HotelNameMatch
}

export interface RoomOffer {
  roomId?: string
  rateId?: string
  name?: string
  code?: string
  board?: { code?: string; name?: string }
  price?: { amount: number; currency: string }
  cancellation?: {
    refundable?: boolean
    freeCancellationBefore?: string | null
    description?: string | null
  }
}
