// lib/api/hotels.ts
import { http } from './client'
import { RoomOccupancyConfig } from '../../types/general'
import { RoomAvailabilityDto } from '../../types/RoomAvailabilityDto'
import type { CurrencySource, SupportedCurrency } from '@/lib/currency/constants'

// ============== TYPES ==============

/** Error response types for room availability */
export type RoomAvailabilityErrorType =
  | 'NO_AVAILABILITY' // 404 - No rooms available
  | 'SERVICE_UNAVAILABLE' // 503 - Provider service down
  | 'SERVER_ERROR' // 500 - Internal server error
  | 'BAD_REQUEST' // 400 - Invalid request parameters
  | 'UNKNOWN' // Other errors

export interface RoomAvailabilityError {
  type: RoomAvailabilityErrorType
  status: number
  message: string
  canRetry: boolean
  showAlternatives: boolean
  showSupport: boolean
}

/** Filter types for hotel search */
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

/** Search result pagination */
export interface SearchPagination {
  page: number
  pageSize: number
  totalPages: number
}

/** One hotel in the search results list */
export interface HotelDto {
  /** Supplier-wide identifier */
  id: string

  /** Numeric identifier */
  hid: number

  /** Hotel name */
  name?: string

  /** Hotel type (e.g., "hotel", "apartment", "resort") */
  kind?: string

  /** List of amenities/features */
  features: string[]

  isPackage: boolean

  showPrice: string
  showCurrency: string
  showRoomName: string
  showBeddingType: string

  images: string[]
  starRating: number
  address: string

  /** Distance to city center in meters */
  distanceToCenter?: number

  /** Meal plan for the cheapest rate */
  meal: string
  showMeal: string

  /** Whether the cheapest rate has free cancellation */
  freeCancellation: boolean
}

/** Hotel search results response */
export interface SearchResultDto {
  /** Total number of hotels that match the query */
  total: number

  /** Array of hotels for the current page */
  hotels: HotelDto[]

  pagination: SearchPagination

  searchId: string
  effectiveCurrency?: SupportedCurrency
  currencySource?: CurrencySource

  /** Applied filters information */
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

/** Search status response */
export interface SearchStatus {
  searchId: string
  status: 'pending' | 'completed' | 'failed'
  message?: string
  effectiveCurrency?: SupportedCurrency
  currencySource?: CurrencySource
}

/** Chat search request */
export interface ChatSearchRequest {
  destination?: string
  region_id?: number
  region_name?: string
  check_in: string
  check_out: string
  hotel_name?: string
  guests: RoomOccupancyConfig
  currency?: string
}

export interface DescriptionItem {
  title: string
  paragraphs: string[]
}

interface AmenityGroup {
  groupName: string
  groupNameKey?: string
  features: string[]
}

interface PoiItem {
  name: string
  distance: number
}

// Hotel page dto.
export interface HotelPageDto {
  description: DescriptionItem[]
  longitude: number
  latitude: number
  amenities: AmenityGroup[]

  /** Supplier‑wide identifier (string, kept for later detail calls). */
  id: string

  /** Numeric identifier – often useful for DB indexing, but optional. */
  hid: number

  /** Hotel name the UI may show. */
  name?: string

  images: string[]

  starRating: number

  address: string

  /** Processed metapolicies from backend - only present when hasAnyPolicies is true */
  metapolicies?: ProcessedMetapolicies

  /** Additional information about the hotel */
  extraInfo?: Record<string, unknown>

  /** Points of interest near the hotel, grouped by type */
  pointsOfInterest?: Record<string, PoiItem[]>
}

export interface ProcessedMetapolicies {
  policies: Array<{
    type: string // e.g., "parking", "internet", "meal"
    description: string // Pre-formatted text ready to display
  }>
  hasAnyPolicies: boolean
}

// ============== API FUNCTIONS ==============

function getAbortError() {
  const error = new Error('Request aborted')
  error.name = 'AbortError'
  return error
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw getAbortError()
  }
}

function abortableDelay(ms: number, signal?: AbortSignal) {
  if (!signal) {
    return new Promise<void>(resolve => setTimeout(resolve, ms))
  }
  if (signal.aborted) {
    return Promise.reject(getAbortError())
  }

  return new Promise<void>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    const onAbort = () => {
      clearTimeout(timeoutId)
      signal.removeEventListener('abort', onAbort)
      reject(getAbortError())
    }

    signal.addEventListener('abort', onAbort, { once: true })
  })
}

/**
 * Start a hotel search and return the search ID
 */
export async function startHotelsSearch(
  request: ChatSearchRequest,
  locale?: string,
  currency?: string,
  signal?: AbortSignal
): Promise<SearchStatus> {
  const config = {
    ...(locale ? { headers: { 'Accept-Language': locale } } : {}),
    ...(signal ? { signal } : {}),
  }
  const { data } = await http.post<SearchStatus>(
    '/hotels/chat-search',
    { ...request, ...(currency ? { currency } : {}) },
    config
  )
  return data
}

/**
 * Check the status of a hotel search
 */
export async function getSearchStatus(searchId: string, signal?: AbortSignal): Promise<SearchStatus> {
  const { data } = await http.post<SearchStatus>(
    '/hotels/chat-search/status',
    { searchId },
    signal ? { signal } : undefined
  )
  return data
}

/**
 * Wait for search completion with polling
 */
export async function waitForSearchCompletion(searchId: string, signal?: AbortSignal): Promise<void> {
  const checkStatus = async () => getSearchStatus(searchId, signal)

  // Check immediately
  throwIfAborted(signal)
  let status = await checkStatus()
  if (status.status === 'completed') return
  if (status.status === 'failed') throw new Error(status.message || 'Search failed')

  // Poll with exponential backoff
  let delay = 500
  while (true) {
    throwIfAborted(signal)
    await abortableDelay(delay, signal)
    throwIfAborted(signal)
    status = await checkStatus()

    if (status.status === 'completed') return
    if (status.status === 'failed') throw new Error(status.message || 'Search failed')

    // Exponential backoff up to 5 seconds
    delay = Math.min(delay * 1.2, 5000)
  }
}

/**
 * Get a page of search results with optional filters
 */
export async function getSearchPage(
  searchId: string,
  page: number = 1,
  pageSize: number = 20,
  filters?: HotelFilters,
  locale?: string,
  currency?: string,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  const config = {
    ...(locale ? { headers: { 'Accept-Language': locale } } : {}),
    ...(signal ? { signal } : {}),
  }
  const { data } = await http.post<SearchResultDto>(
    '/hotels/chat-search/results',
    {
      searchId,
      page,
      pageSize,
      filters,
      ...(currency ? { currency } : {}),
    },
    config
  )
  return data
}

/**
 * Get available filters for a search
 */
export async function getAvailableFilters(
  searchId: string,
  signal?: AbortSignal
): Promise<AvailableFilters> {
  const { data } = await http.post<AvailableFilters>(
    '/hotels/chat-search/filters',
    { searchId },
    signal ? { signal } : undefined
  )
  return data
}

/**
 * Main search function that handles the full flow
 * Starts search, waits for completion, and returns first page of results
 */
export async function hotelsSearch(
  request: ChatSearchRequest,
  locale?: string,
  currency?: string,
  filters?: HotelFilters,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  const startResult = await startHotelsSearch(request, locale, currency, signal)
  await waitForSearchCompletion(startResult.searchId, signal)

  const firstPage = await getSearchPage(startResult.searchId, 1, 20, filters, locale, currency, signal)
  return {
    ...firstPage,
    effectiveCurrency: firstPage.effectiveCurrency ?? startResult.effectiveCurrency,
    currencySource: firstPage.currencySource ?? startResult.currencySource,
  }
}

/**
 * Get hotel page details
 */
export async function getHotelPage(args: {
  hid: number
  checkin?: string
  checkout?: string
  guests: RoomOccupancyConfig
  locale?: string
  currency?: string
}): Promise<HotelPageDto> {
  const { locale, currency, ...body } = args
  const { data } = await http.post<HotelPageDto>(
    '/hotels/hotel-page',
    { ...body, ...(currency ? { currency } : {}) },
    locale ? { headers: { 'Accept-Language': locale } } : undefined
  )
  return data
}

/**
 * Convert HTTP error to structured room availability error
 */
export function parseRoomAvailabilityError(error: unknown): RoomAvailabilityError {
  // Import HttpError type dynamically to avoid circular dependency
  const httpError = error as { status?: number; message?: string; data?: unknown }
  const status = httpError.status || 500
  const message = httpError.message || 'An unknown error occurred'

  switch (status) {
    case 404:
      return {
        type: 'NO_AVAILABILITY',
        status: 404,
        message: 'No rooms available for your selected dates',
        canRetry: false,
        showAlternatives: true,
        showSupport: false,
      }
    case 503:
      return {
        type: 'SERVICE_UNAVAILABLE',
        status: 503,
        message:
          'Our hotel provider is temporarily unavailable. Please try again in a few moments.',
        canRetry: true,
        showAlternatives: false,
        showSupport: false,
      }
    case 500:
      return {
        type: 'SERVER_ERROR',
        status: 500,
        message: 'Something went wrong. Please contact support if this persists.',
        canRetry: false,
        showAlternatives: false,
        showSupport: true,
      }
    case 400:
      return {
        type: 'BAD_REQUEST',
        status: 400,
        message: 'Invalid request parameters. Please try again.',
        canRetry: false,
        showAlternatives: false,
        showSupport: true,
      }
    default:
      return {
        type: 'UNKNOWN',
        status,
        message: message || 'An unexpected error occurred. Please try again.',
        canRetry: true,
        showAlternatives: false,
        showSupport: false,
      }
  }
}

/**
 * Get room availability for a hotel
 */
export async function getRoomAvailability(args: {
  hid: number
  checkin: string
  checkout: string
  guests: RoomOccupancyConfig
  searchId?: string
  locale?: string
  currency?: string
}): Promise<RoomAvailabilityDto> {
  const { locale, currency, ...body } = args
  const { data } = await http.post<RoomAvailabilityDto>(
    '/hotels/hotel-rooms',
    { ...body, ...(currency ? { currency } : {}) },
    locale ? { headers: { 'Accept-Language': locale } } : undefined
  )
  return data
}
