import { HttpError } from '@/lib/api/client'
import { parseDate } from '@/lib/search/dates'
import type { ChatShortlistSnapshot } from '@/lib/api/chat-shortlist'
import type { RoomOccupancyConfig } from '@/types/general'
import type { HotelFilters, HotelDto, SearchResultDto, TravelArtifactHotelSearch } from '@/types/searchResultDto'

export const CHAT_ARTIFACT_PAGE_SIZE = 5

export type EditableCriteria = {
  destination: string
  checkIn: string
  checkOut: string
  guests: RoomOccupancyConfig
  minPrice: string
  maxPrice: string
  freeCancellation: boolean
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

export function readErrorCode(error: unknown): string | null {
  if (error instanceof HttpError && isRecord(error.data)) {
    const nested = error.data.error
    if (isRecord(nested) && typeof nested.code === 'string') {
      return nested.code
    }
    if (typeof error.data.error === 'string') {
      return error.data.error
    }
  }
  return null
}

export function isPastDate(value: string): boolean {
  if (!value) return false
  const today = new Date()
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')
  return value < todayKey
}

export const normalizeHotel = (hotel: HotelDto): HotelDto => ({
  ...hotel,
  id: String(hotel.id ?? hotel.hotelId ?? hotel.supplierHotelId),
  hotelId: String(hotel.hotelId ?? hotel.id ?? hotel.supplierHotelId),
  supplierCode: hotel.supplierCode ?? '',
  supplierHotelId: String(hotel.supplierHotelId ?? hotel.hotelId ?? hotel.id),
  rooms: Array.isArray(hotel.rooms) ? hotel.rooms : [],
  images: Array.isArray(hotel.images) ? hotel.images : [],
})

export const artifactToResult = (artifact: TravelArtifactHotelSearch): SearchResultDto => ({
  total: artifact.results.total,
  hotels: artifact.results.hotels.map(normalizeHotel),
  pagination: {
    page: artifact.results.page,
    pageSize: artifact.results.pageSize || CHAT_ARTIFACT_PAGE_SIZE,
    totalPages: artifact.results.totalPages,
  },
  searchId: artifact.id,
  nameMatch: artifact.results.nameMatch,
})

export function buildCriteria(artifact: TravelArtifactHotelSearch): EditableCriteria {
  const filters = artifact.criteria.filters ?? {}
  return {
    destination:
      artifact.criteria.destination?.name ??
      artifact.criteria.destination?.query ??
      artifact.title ??
      '',
    checkIn: artifact.criteria.checkIn ?? '',
    checkOut: artifact.criteria.checkOut ?? '',
    guests: artifact.criteria.guests?.length
      ? artifact.criteria.guests
      : [{ adults: 2, children: [] }],
    minPrice: filters.minPrice ?? '',
    maxPrice: filters.maxPrice ?? '',
    freeCancellation: filters.freeCancellation === 'true',
  }
}

export function buildFilters(criteria: EditableCriteria): HotelFilters {
  const filters: HotelFilters = {}
  if (criteria.minPrice) filters.minPrice = criteria.minPrice
  if (criteria.maxPrice) filters.maxPrice = criteria.maxPrice
  if (criteria.freeCancellation) filters.freeCancellation = 'true'
  return filters
}

export function buildFilterChips(
  criteria: EditableCriteria,
  t: (key: string, values?: Record<string, string | number | Date>) => string
) {
  const chips: Array<{ key: keyof EditableCriteria; label: string }> = []
  if (criteria.minPrice) {
    chips.push({ key: 'minPrice', label: t('filters.minPrice', { value: criteria.minPrice }) })
  }
  if (criteria.maxPrice) {
    chips.push({ key: 'maxPrice', label: t('filters.maxPrice', { value: criteria.maxPrice }) })
  }
  if (criteria.freeCancellation) {
    chips.push({ key: 'freeCancellation', label: t('filters.freeCancellation') })
  }
  return chips
}

export function getGuestCounts(
  guests: RoomOccupancyConfig
): { rooms: number; guests: number } {
  return {
    rooms: Math.max(1, guests.length),
    guests: guests.reduce(
      (total, room) => total + room.adults + room.children.length,
      0
    ),
  }
}

export const isValidCoordinate = (
  coordinates: { latitude?: number; longitude?: number } | undefined
): coordinates is { latitude: number; longitude: number } =>
  typeof coordinates?.latitude === 'number' &&
  Number.isFinite(coordinates.latitude) &&
  typeof coordinates.longitude === 'number' &&
  Number.isFinite(coordinates.longitude)

export const coordinatesToPlaceId = (coordinates: {
  latitude: number
  longitude: number
}): string => `${coordinates.latitude},${coordinates.longitude}`

export function getNights(checkIn: string, checkOut: string): number {
  const start = parseDate(checkIn)
  const end = parseDate(checkOut)
  if (!start || !end) return 1
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000))
}

export function getDateRangeSummary(
  checkIn: string,
  checkOut: string,
  locale: string
): string {
  const checkInDate = parseDate(checkIn)
  const checkOutDate = parseDate(checkOut)
  if (!checkInDate || !checkOutDate) return ''
  const formatter = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
  return `${formatter.format(checkInDate)} - ${formatter.format(checkOutDate)}`
}

export function getHotelImage(hotel: HotelDto): string | null {
  const image = hotel.mainImageUrl ?? hotel.images?.[0]
  return image ? image.replace('{size}', '640x400') : null
}

export function getReviewCount(hotel: HotelDto): number | null {
  const value = hotel.reviewCount
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

export function getScore(hotel: HotelDto): number | null {
  const value =
    hotel.reviewRating ??
    (hotel as HotelDto & { rating?: unknown }).rating ??
    (hotel as HotelDto & { reviewScore?: unknown }).reviewScore ??
    (hotel as HotelDto & { score?: unknown }).score
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export const hasNoRates = (hotel: HotelDto): boolean =>
  hotel.availabilityStatus === 'no_rates' || (!hotel.minRate && hotel.rooms.length === 0)

export function buildOptimisticShortlistSnapshot(hotel: HotelDto): ChatShortlistSnapshot {
  const firstRoom = hotel.rooms?.[0]
  const boardName = firstRoom?.board?.name ?? firstRoom?.board?.code
  const imageUrl = getHotelImage(hotel)
  return {
    version: 1,
    name: hotel.name?.trim() || hotel.hotelId,
    ...(hotel.address ? { address: hotel.address } : {}),
    ...(hotel.city ? { city: hotel.city } : {}),
    ...(hotel.countryCode ? { countryCode: hotel.countryCode } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    ...(typeof hotel.starRating === 'number' ? { starRating: hotel.starRating } : {}),
    ...(typeof hotel.reviewRating === 'number' ? { reviewRating: hotel.reviewRating } : {}),
    ...(typeof hotel.reviewCount === 'number' ? { reviewCount: hotel.reviewCount } : {}),
    ...(boardName ? { boardName } : {}),
    freeCancellation:
      hotel.freeCancellation ?? firstRoom?.cancellation?.refundable ?? false,
    ...(hotel.minRate
      ? {
          lastSeenRate: {
            amount: hotel.minRate.amount,
            currency: hotel.minRate.currency,
            capturedAt: new Date().toISOString(),
          },
        }
      : {}),
  }
}

export function readRefetchBody(
  artifact: TravelArtifactHotelSearch
): Record<string, unknown> {
  const body = artifact.actions?.refetch?.body
  return isRecord(body) ? body : {}
}

export const readOptionalString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

export const readOptionalBoolean = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined

export function getReviewLabelKey(score: number): string {
  if (score >= 9) return 'reviewLabels.wonderful'
  if (score >= 8) return 'reviewLabels.fabulous'
  if (score >= 7) return 'reviewLabels.veryGood'
  return 'reviewLabels.good'
}
