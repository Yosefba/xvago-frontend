// lib/api/destinations.ts
import { http } from './client'
import type { RoomOccupancyConfig } from '@/types/general'
import type { HotelFilters, SearchResultDto, SearchStatus } from './hotels'
import type { CurrencySource, SupportedCurrency } from '@/lib/currency/constants'

// ============== TYPES ==============

export interface Destination {
  /** UUID for destination-based search */
  id: string
  /** Canonical destination name (English) */
  destination: string
  /** Localized destination name */
  destinationLocalized: string
  /** Image URL for the destination */
  imageUrl?: string
  /** Source of the image */
  imageSource?: 'r2' | 'pixabay'
}

export interface PopularDestinationsResponse {
  country: string
  locale: string
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
}

/** Request body for destination-based hotel search */
export interface DestinationSearchRequest {
  destination_id: string
  destination_name_localized?: string
  check_in: string
  check_out: string
  guests: RoomOccupancyConfig
  currency?: string
}

/** Response from starting a destination search */
export interface DestinationSearchResponse {
  searchId: string
  effectiveCurrency?: SupportedCurrency
  currencySource?: CurrencySource
  destination: {
    id: string
    name: string
    localizedName: string
  }
  message: string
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
 * Get popular destinations for the user's country
 * Country is auto-detected from CF-IPCountry header on backend
 * Locale can be sent via Accept-Language header
 */
export async function getPopularDestinations(locale?: string): Promise<PopularDestinationsResponse> {
  const { data } = await http.get<PopularDestinationsResponse>(
    '/destinations/popular',
    locale ? { headers: { 'Accept-Language': locale } } : undefined
  )
  return data
}

/**
 * Start a destination-based hotel search and return the search ID
 */
export async function startDestinationSearch(
  request: DestinationSearchRequest,
  locale?: string,
  currency?: string,
  signal?: AbortSignal
): Promise<DestinationSearchResponse> {
  const config = {
    ...(locale ? { headers: { 'Accept-Language': locale } } : {}),
    ...(signal ? { signal } : {}),
  }
  const { data } = await http.post<DestinationSearchResponse>(
    '/hotels/destination-search',
    { ...request, ...(currency ? { currency } : {}) },
    config
  )
  return data
}

/**
 * Check the status of a destination search (reuses hotel search status endpoint)
 */
export async function getDestinationSearchStatus(
  searchId: string,
  signal?: AbortSignal
): Promise<SearchStatus> {
  const { data } = await http.post<SearchStatus>(
    '/hotels/chat-search/status',
    { searchId },
    signal ? { signal } : undefined
  )
  return data
}

/**
 * Wait for destination search completion with polling
 */
export async function waitForDestinationSearchCompletion(
  searchId: string,
  signal?: AbortSignal
): Promise<void> {
  const checkStatus = async () => getDestinationSearchStatus(searchId, signal)

  // Check immediately
  throwIfAborted(signal)
  let status = await checkStatus()
  if (status.status === 'completed') return
  if (status.status === 'failed') throw new Error(status.message ?? 'Search failed')

  // Poll with exponential backoff
  let delay = 500
  while (true) {
    throwIfAborted(signal)
    await abortableDelay(delay, signal)
    throwIfAborted(signal)
    status = await checkStatus()

    if (status.status === 'completed') return
    if (status.status === 'failed') throw new Error(status.message ?? 'Search failed')

    // Exponential backoff up to 5 seconds
    delay = Math.min(delay * 1.2, 5000)
  }
}

/**
 * Get a page of destination search results (reuses hotel search results endpoint)
 */
export async function getDestinationSearchPage(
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
    { searchId, page, pageSize, filters, ...(currency ? { currency } : {}) },
    config
  )
  return data
}

/**
 * Main destination search function that handles the full flow
 * Starts search, waits for completion, and returns first page of results
 */
export async function destinationSearch(
  request: DestinationSearchRequest,
  locale?: string,
  currency?: string,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  const startResult = await startDestinationSearch(request, locale, currency, signal)
  await waitForDestinationSearchCompletion(startResult.searchId, signal)

  const firstPage = await getDestinationSearchPage(
    startResult.searchId,
    1,
    20,
    undefined,
    locale,
    currency,
    signal
  )
  return {
    ...firstPage,
    effectiveCurrency: firstPage.effectiveCurrency ?? startResult.effectiveCurrency,
    currencySource: firstPage.currencySource ?? startResult.currencySource,
  }
}
