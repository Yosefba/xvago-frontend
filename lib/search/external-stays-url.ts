import type { RoomOccupancyConfig } from '@/types/general'

type ExternalDate = Date | string | null | undefined

export type ExternalStaysTarget = {
  placeId: string
  name: string
  placeTypes?: string[]
}

export type BuildExternalStaysUrlArgs = {
  target: ExternalStaysTarget
  checkIn: ExternalDate
  checkOut: ExternalDate
  occupancy: RoomOccupancyConfig
  language: string
  currency?: string | null
  hotelId?: string | number | null
  baseUrl?: string
}

const DEFAULT_EXTERNAL_STAYS_HOTEL_SEARCH_URL = 'https://stays.xvago.com/hotels'

const formatExternalDate = (date: ExternalDate): string => {
  if (!date) return ''
  if (typeof date === 'string') return date

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getExternalStaysBaseUrl = (): string =>
  process.env.NEXT_PUBLIC_STAYS_HOTEL_SEARCH_URL?.trim() ||
  process.env.NEXT_PUBLIC_GOOGLE_PLACES_HOTEL_SEARCH_URL?.trim() ||
  process.env.NEXT_PUBLIC_NUITEE_HOTEL_SEARCH_URL?.trim() ||
  DEFAULT_EXTERNAL_STAYS_HOTEL_SEARCH_URL

export const encodeExternalOccupancies = (occupancy: RoomOccupancyConfig): string => {
  const serialized = JSON.stringify(occupancy)

  if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    return window.btoa(serialized)
  }

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(serialized, 'utf8').toString('base64')
  }

  return serialized
}

const getTotalAdults = (occupancy: RoomOccupancyConfig): number =>
  occupancy.reduce((sum, room) => sum + room.adults, 0)

const getChildrenParam = (occupancy: RoomOccupancyConfig): string =>
  occupancy
    .flatMap(room => room.children ?? [])
    .map(age => String(age))
    .join(',')

const ensureHotelsPath = (url: URL): void => {
  if (url.pathname === '/' || url.pathname === '') {
    url.pathname = '/hotels'
  }
}

export const buildExternalStaysUrl = ({
  target,
  checkIn,
  checkOut,
  occupancy,
  language,
  currency,
  hotelId,
  baseUrl,
}: BuildExternalStaysUrlArgs): string => {
  const url = new URL(baseUrl || getExternalStaysBaseUrl())
  ensureHotelsPath(url)

  if (hotelId) {
    const basePath = url.pathname.replace(/\/$/, '')
    url.pathname = `${basePath}/${encodeURIComponent(String(hotelId))}`
  }

  url.searchParams.set('source', 'hotels')
  url.searchParams.set('placeId', target.placeId)
  if (target.placeTypes) {
    url.searchParams.set('placeTypes', target.placeTypes.join(','))
  }
  url.searchParams.set('checkin', formatExternalDate(checkIn))
  url.searchParams.set('checkout', formatExternalDate(checkOut))
  url.searchParams.set('rooms', String(occupancy.length))
  url.searchParams.set('adults', String(getTotalAdults(occupancy)))
  url.searchParams.set('name', target.name)
  url.searchParams.set('occupancies', encodeExternalOccupancies(occupancy))
  url.searchParams.set('language', language)
  url.searchParams.set('currency', currency?.trim() || 'EUR')
  url.searchParams.set('children', getChildrenParam(occupancy))

  return url.toString()
}

export const getExternalStaysRedirectPath = (externalStaysUrl: string): string => {
  const url = new URL(externalStaysUrl)
  return `${url.pathname}${url.search}${url.hash}`
}
