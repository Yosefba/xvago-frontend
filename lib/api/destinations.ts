import { http } from './client'
import type { RoomOccupancyConfig } from '@/types/general'
import type { HotelFilters, SearchResultDto, SearchStatus } from './hotels'

export interface Destination {
  id: string
  destination: string
  destinationLocalized: string
  imageUrl?: string
  imageSource?: 'r2' | 'pixabay'
}

export interface PopularDestinationsResponse {
  country: string
  locale: string
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
}

export interface DestinationCoordinatesRequest {
  id?: string
  destination: string
  destinationLocalized?: string
  country?: string
}

export interface DestinationCoordinatesResponse {
  destination: string
  destinationLocalized?: string
  latitude: number
  longitude: number
}

export interface DestinationSearchRequest {
  destinationId: string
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

export async function getPopularDestinations(locale?: string): Promise<PopularDestinationsResponse> {
  const { data } = await http.get<PopularDestinationsResponse>(
    '/destinations/popular',
    locale ? { headers: { 'Accept-Language': locale } } : undefined
  )
  return data
}

export async function getDestinationCoordinates(
  request: DestinationCoordinatesRequest,
  locale?: string,
  signal?: AbortSignal
): Promise<DestinationCoordinatesResponse> {
  const { data } = await http.get<DestinationCoordinatesResponse>('/destinations/coordinates', {
    params: {
      id: request.id,
      destination: request.destination,
      destinationLocalized: request.destinationLocalized,
      country: request.country,
    },
    ...(locale ? { headers: { 'Accept-Language': locale } } : {}),
    ...(signal ? { signal } : {}),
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
    request,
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
