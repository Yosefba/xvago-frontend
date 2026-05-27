import { http } from './client'
import type { CurrencySource } from '@/lib/currency/constants'
import { RoomOccupancyConfig } from '../../types/general'
import { RoomAvailabilityDto } from '../../types/RoomAvailabilityDto'

export type HotelIdentifier = string | number

export type RoomAvailabilityErrorType =
  | 'NO_AVAILABILITY'
  | 'SERVICE_UNAVAILABLE'
  | 'SERVER_ERROR'
  | 'BAD_REQUEST'
  | 'UNKNOWN'

export interface RoomAvailabilityError {
  type: RoomAvailabilityErrorType
  status: number
  message: string
  canRetry: boolean
  showAlternatives: boolean
  showSupport: boolean
}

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

export interface SearchPagination {
  page: number
  pageSize: number
  totalPages: number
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

export interface SearchResultDto {
  total: number
  hotels: HotelDto[]
  pagination: SearchPagination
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
  currencySource?: CurrencySource | string
  nameMatch?: HotelSearchNameMatch
}

export interface SearchStatus {
  searchId: string
  status: 'accepted' | 'pending' | 'processing' | 'completed' | 'failed'
  message?: string
  createdAt?: string
  expiresAt?: string
  metadata?: { locale?: string }
  effectiveCurrency?: string
  currencySource?: CurrencySource | string
}

export interface ChatSearchRequest {
  destination?: string
  checkIn: string
  checkOut: string
  hotelName?: string
  guests: RoomOccupancyConfig
  latitude?: number
  longitude?: number
  radius?: number
  limit?: number
  cityName?: string
  countryCode?: string
  hotelIds?: string[]
  includeUnavailable?: boolean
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

export interface HotelPageDto {
  description?: DescriptionItem[]
  longitude?: number
  latitude?: number
  amenities?: AmenityGroup[]
  id: string
  hotelId?: string
  supplierCode?: string
  supplierHotelId?: string
  name?: string
  address?: string
  city?: string
  countryCode?: string
  images?: string[]
  starRating?: number
  metapolicies?: ProcessedMetapolicies
  extraInfo?: Record<string, unknown>
  pointsOfInterest?: Record<string, PoiItem[]>
  raw?: unknown
}

export interface ProcessedMetapolicies {
  policies: Array<{
    type: string
    description: string
  }>
  hasAnyPolicies: boolean
}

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

export async function startHotelsSearch(
  request: ChatSearchRequest,
  locale?: string,
  signal?: AbortSignal
): Promise<SearchStatus> {
  const config = {
    ...(locale ? { headers: { 'Accept-Language': locale } } : {}),
    ...(signal ? { signal } : {}),
  }
  const { data } = await http.post<SearchStatus>('/hotels/chat-search', request, config)
  return data
}

export async function getSearchStatus(searchId: string, signal?: AbortSignal): Promise<SearchStatus> {
  const { data } = await http.post<SearchStatus>(
    '/hotels/chat-search/status',
    { searchId },
    signal ? { signal } : undefined
  )
  return data
}

export async function waitForSearchCompletion(searchId: string, signal?: AbortSignal): Promise<void> {
  const checkStatus = async () => getSearchStatus(searchId, signal)

  throwIfAborted(signal)
  let status = await checkStatus()
  if (status.status === 'completed') return
  if (status.status === 'failed') throw new Error(status.message || 'Search failed')

  let delay = 500
  while (true) {
    throwIfAborted(signal)
    await abortableDelay(delay, signal)
    throwIfAborted(signal)
    status = await checkStatus()

    if (status.status === 'completed') return
    if (status.status === 'failed') throw new Error(status.message || 'Search failed')

    delay = Math.min(delay * 1.2, 5000)
  }
}

export async function getSearchPage(
  searchId: string,
  page: number = 1,
  pageSize: number = 20,
  filters?: HotelFilters,
  locale?: string,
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
    },
    config
  )
  return data
}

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

export async function hotelsSearch(
  request: ChatSearchRequest,
  locale?: string,
  filters?: HotelFilters,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  const startResult = await startHotelsSearch(request, locale, signal)
  await waitForSearchCompletion(startResult.searchId, signal)

  const result = await getSearchPage(startResult.searchId, 1, 20, filters, locale, signal)
  return {
    ...result,
    effectiveCurrency: result.effectiveCurrency ?? startResult.effectiveCurrency,
    currencySource: result.currencySource ?? startResult.currencySource,
  }
}

export async function getHotelPage(args: {
  hotelId: HotelIdentifier
  guests?: RoomOccupancyConfig
  locale?: string
}): Promise<HotelPageDto> {
  const { locale, hotelId } = args
  const { data } = await http.post<HotelPageDto>(
    '/hotels/hotel-page',
    { hotelId: String(hotelId) },
    locale ? { headers: { 'Accept-Language': locale } } : undefined
  )
  return data
}

export function parseRoomAvailabilityError(error: unknown): RoomAvailabilityError {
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

export async function getRoomAvailability(args: {
  hotelId: HotelIdentifier
  checkIn: string
  checkOut: string
  guests: RoomOccupancyConfig
  searchId?: string
  locale?: string
}): Promise<RoomAvailabilityDto> {
  const { locale, hotelId, checkIn, checkOut, guests, searchId } = args
  const { data } = await http.post<RoomAvailabilityDto>(
    '/hotels/hotel-rooms',
    {
      hotelId: String(hotelId),
      checkIn,
      checkOut,
      guests,
      searchId,
    },
    locale ? { headers: { 'Accept-Language': locale } } : undefined
  )
  return data
}
