/**
 * Search parameters parsing and building utilities
 * Central module for URL <-> search criteria conversion
 */

import { z } from 'zod'
import type { HotelFilters } from '@/lib/api/hotels'
import type { RoomOccupancyConfig } from '@/types/general'
import { parseDate, formatDate, ensureValidDateRange } from './dates'
import { parseOccupancy, serializeOccupancy, DEFAULT_OCCUPANCY } from './occupancy'
import { normalizeCurrency, type SupportedCurrency } from '@/lib/currency/constants'

// Re-export utilities for convenience
export { formatDate, parseDate, ensureValidDateRange } from './dates'
export { parseOccupancy, serializeOccupancy, DEFAULT_OCCUPANCY } from './occupancy'
export { parseHotelSlug, buildHotelSlug, buildHotelPath } from './hotel-slug'

const filterKeys = [
  'hotelName',
  'kind',
  'minStarRating',
  'maxStarRating',
  'starRatings',
  'minPrice',
  'maxPrice',
  'freeCancellation',
  'mealPlans',
  'features',
  'maxDistanceToCenter',
] as const

export const searchParamsSchema = z.object({
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  guests: z.string().optional(),
  currency: z.string().optional(),
  hotelName: z.string().optional(),
  kind: z.string().optional(),
  minStarRating: z.string().optional(),
  maxStarRating: z.string().optional(),
  starRatings: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  freeCancellation: z.string().optional(),
  mealPlans: z.string().optional(),
  features: z.string().optional(),
  maxDistanceToCenter: z.string().optional(),
})

export type ParsedSearchCriteria = {
  regionId: number
  regionName: string
  checkIn: string
  checkOut: string
  guests: RoomOccupancyConfig
  currency: SupportedCurrency
  filters: HotelFilters
}

export type ParsedDestinationSearchCriteria = {
  destinationId: string
  destinationName: string
  checkIn: string
  checkOut: string
  guests: RoomOccupancyConfig
  currency: SupportedCurrency
  filters: HotelFilters
}

const extractFilters = (validated: z.infer<typeof searchParamsSchema>): HotelFilters => {
  const filters: HotelFilters = {}

  for (const key of filterKeys) {
    const value = validated[key]
    if (value !== undefined && value !== null && value !== '') {
      filters[key] = value
    }
  }

  return filters
}

/**
 * Parse URL search params into structured search criteria
 */
export function parseSearchParams(
  searchParams: URLSearchParams | Record<string, string | undefined> | null,
  regionId: string | number,
  regionName: string
): ParsedSearchCriteria {
  const paramsObject =
    searchParams instanceof URLSearchParams
      ? Object.fromEntries(searchParams.entries())
      : (searchParams ?? {})

  const validated = searchParamsSchema.parse(paramsObject)

  const range = ensureValidDateRange(parseDate(validated.checkIn), parseDate(validated.checkOut))
  const guests = parseOccupancy(validated.guests) ?? DEFAULT_OCCUPANCY

  return {
    regionId: typeof regionId === 'number' ? regionId : Number.parseInt(regionId, 10),
    regionName: decodeURIComponent(regionName),
    checkIn: formatDate(range.checkIn),
    checkOut: formatDate(range.checkOut),
    guests,
    currency: normalizeCurrency(validated.currency),
    filters: extractFilters(validated),
  }
}

/**
 * Build URLSearchParams from search criteria
 */
export function buildSearchQuery(
  next: Partial<{
    checkIn: string
    checkOut: string
    guests: RoomOccupancyConfig
    currency: SupportedCurrency
    filters: HotelFilters
  }>
): URLSearchParams {
  const params = new URLSearchParams()

  if (next.checkIn) params.set('checkIn', next.checkIn)
  if (next.checkOut) params.set('checkOut', next.checkOut)
  if (next.guests) params.set('guests', serializeOccupancy(next.guests))
  if (next.currency) params.set('currency', next.currency)

  Object.entries(next.filters ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  })

  return params
}

/**
 * Get list of all filter keys
 */
export function getFilterKeys(): string[] {
  return [...filterKeys]
}

/**
 * Parse URL search params into destination search criteria
 */
export function parseDestinationSearchParams(
  searchParams: URLSearchParams | Record<string, string | undefined> | null,
  destinationId: string,
  destinationName: string
): ParsedDestinationSearchCriteria {
  const paramsObject =
    searchParams instanceof URLSearchParams
      ? Object.fromEntries(searchParams.entries())
      : (searchParams ?? {})

  const validated = searchParamsSchema.parse(paramsObject)

  const range = ensureValidDateRange(parseDate(validated.checkIn), parseDate(validated.checkOut))
  const guests = parseOccupancy(validated.guests) ?? DEFAULT_OCCUPANCY

  return {
    destinationId,
    destinationName: decodeURIComponent(destinationName),
    checkIn: formatDate(range.checkIn),
    checkOut: formatDate(range.checkOut),
    guests,
    currency: normalizeCurrency(validated.currency),
    filters: extractFilters(validated),
  }
}
