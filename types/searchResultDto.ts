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
}

export interface SearchResultChatDto {
  metadata: {
    component: 'hotel_search_results'
    text: string
    checkIn?: string
    checkOut?: string
    check_in?: string
    check_out?: string
    destination: string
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

export interface HotelDto {
  id: string
  hotelId: string
  supplierCode: string
  supplierHotelId: string
  name?: string
  kind?: string
  city?: string
  countryCode?: string
  location?: { latitude?: number; longitude?: number }
  minRate?: { amount: number; currency: string }
  rooms: RoomOffer[]
  images: string[]
  starRating?: number
  address?: string
  distanceToCenter?: number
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
