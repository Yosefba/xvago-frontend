import { RoomOccupancyConfig } from './general'
import type { CurrencySource, SupportedCurrency } from '@/lib/currency/constants'

/* --------------------------------------------------------------
 * Filter types for hotel search
 * -------------------------------------------------------------- */
export interface HotelFilters {
  hotelName?: string
  kind?: string
  minStarRating?: string
  maxStarRating?: string
  starRatings?: string // Comma-separated star ratings (e.g., "3,4,5")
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

/* --------------------------------------------------------------
 * Overall response – what the UI will call "search results".
 * -------------------------------------------------------------- */
export interface SearchResultDto {
  /** Total number of hotels that match the query (for pagination). */
  total: number

  /** Array of hotels returned for the current page. */
  hotels: HotelDto[]

  pagination: {
    page: number
    pageSize: number
    totalPages: number
  }

  searchId: string
  effectiveCurrency?: SupportedCurrency
  currencySource?: CurrencySource

  /** Applied filters information (optional, returned by backend) */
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

  /** Warning message if some filters couldn't be applied */
  warning?: string
}

export interface SearchResultChatDto {
  metadata: {
    component: 'hotel_search_results'
    text: string
    check_in: string
    check_out: string
    destination: string
    guests: RoomOccupancyConfig
    numberOfNights: number
    numberOfGuests: number
    summary: string
    hotel_name?: string // Optional: only for find_hotel_by_name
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

/* --------------------------------------------------------------
 * One hotel in the list.
 * -------------------------------------------------------------- */
export interface HotelDto {
  /** Supplier‑wide identifier (string, kept for later detail calls). */
  id: string

  /** Numeric identifier – often useful for DB indexing, but optional. */
  hid: number

  /** Hotel name the UI may show. */
  name?: string

  /** Hotel type/kind (e.g., "hotel", "apartment", "resort"). */
  kind?: string

  /** Short list of the most important amenities (e.g. "non‑smoking", "balcony"). */
  features: string[]

  isPackage: boolean

  showPrice: string

  showCurrency: string

  showRoomName: string

  showBeddingType: string

  images: string[]

  starRating: number

  address: string

  /** Distance to city center in meters (optional). */
  distanceToCenter?: number

  /** Meal plan for the cheapest rate (e.g. "nomeal", "breakfast", "all_inclusive"). */
  meal: string

  /** Translated meal plan for display */
  showMeal: string

  /** Whether the cheapest rate has free cancellation. */
  freeCancellation: boolean
}
