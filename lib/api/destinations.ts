import { http } from './client'
import type { RoomOccupancyConfig } from '@/types/general'
import type { HotelFilters, SearchResultDto, SearchStatus } from './hotels'

export interface Destination {
  id: string
  placeId: string
  destination: string
  destinationLocalized: string
  countryCode?: string
  placeKind: 'city' | 'region'
  latitude?: number
  longitude?: number
  category: 'domestic' | 'international'
  rank: number
  reason?: string
  tags?: string[]
  image?: {
    id?: string
    url: string
    source: 'r2' | 'pexels' | 'pixabay' | 'wikimedia'
    alt?: string
    attribution?: string
    photographer?: string
    photographerUrl?: string
    providerPageUrl?: string
    licenseName?: string
    licenseUrl?: string
    width?: number
    height?: number
    avgColor?: string
  }
  imageUrl?: string
  imageSource?: 'r2' | 'pexels' | 'pixabay' | 'wikimedia'
}

export interface DestinationSearchRequest {
  placeId: string
  destinationNameLocalized?: string
  checkIn: string
  checkOut: string
  guests: RoomOccupancyConfig
  radius?: number
}

export interface DestinationSearchResponse {
  searchId: string
  destination: {
    id: string
    name: string
    localizedName: string
  }
  message: string
}

export interface PopularDestinationsResponse {
  country: string
  locale: string
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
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

export async function getPopularDestinations(
  locale?: string,
  country?: string
): Promise<PopularDestinationsResponse> {
  const normalizedCountry = country?.trim().toUpperCase()
  const { data } = await http.get<PopularDestinationsResponse>('/destinations/popular', {
    params: normalizedCountry ? { country: normalizedCountry } : undefined,
    ...(locale ? { headers: { 'Accept-Language': locale } } : {}),
  })
  return data
}

export async function startDestinationSearch(
  request: DestinationSearchRequest,
  locale?: string,
  signal?: AbortSignal
): Promise<DestinationSearchResponse> {
  const config = {
    ...(locale ? { headers: { 'Accept-Language': locale } } : {}),
    ...(signal ? { signal } : {}),
  }
  const { data } = await http.post<DestinationSearchResponse>(
    '/hotels/destination-search',
    {
      placeId: request.placeId,
      destination_name_localized: request.destinationNameLocalized,
      check_in: request.checkIn,
      check_out: request.checkOut,
      guests: request.guests,
      radius: request.radius,
    },
    config
  )
  return data
}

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

export async function waitForDestinationSearchCompletion(
  searchId: string,
  signal?: AbortSignal
): Promise<void> {
  const checkStatus = async () => getDestinationSearchStatus(searchId, signal)

  throwIfAborted(signal)
  let status = await checkStatus()
  if (status.status === 'completed') return
  if (status.status === 'failed') throw new Error(status.message ?? 'Search failed')

  let delay = 500
  while (true) {
    throwIfAborted(signal)
    await abortableDelay(delay, signal)
    throwIfAborted(signal)
    status = await checkStatus()

    if (status.status === 'completed') return
    if (status.status === 'failed') throw new Error(status.message ?? 'Search failed')

    delay = Math.min(delay * 1.2, 5000)
  }
}

export async function getDestinationSearchPage(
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
    { searchId, page, pageSize, filters },
    config
  )
  return data
}

export async function destinationSearch(
  request: DestinationSearchRequest,
  locale?: string,
  filters?: HotelFilters,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  const startResult = await startDestinationSearch(request, locale, signal)
  await waitForDestinationSearchCompletion(startResult.searchId, signal)

  return getDestinationSearchPage(startResult.searchId, 1, 20, filters, locale, signal)
}
