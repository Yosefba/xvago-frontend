import { getAvailableFilters, getSearchPage, hotelsSearch } from '@/lib/api/hotels'
import { destinationSearch } from '@/lib/api/destinations'
import type { HotelFilters, SearchResultDto } from '@/lib/api/hotels'
import type { ParsedSearchCriteria, ParsedDestinationSearchCriteria } from '@/lib/search/params'

export async function searchHotels(
  criteria: ParsedSearchCriteria,
  locale?: string,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  return hotelsSearch(
    {
      destination: criteria.regionName,
      cityName: criteria.regionName,
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      guests: criteria.guests,
      radius: 20000,
    },
    locale,
    Object.keys(criteria.filters).length > 0 ? criteria.filters : undefined,
    signal
  )
}

export async function searchDestinationHotels(
  criteria: ParsedDestinationSearchCriteria,
  locale?: string,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  return destinationSearch(
    {
      destinationId: criteria.destinationId,
      destinationNameLocalized: criteria.destinationName,
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      guests: criteria.guests,
      radius: 20000,
    },
    locale,
    Object.keys(criteria.filters).length > 0 ? criteria.filters : undefined,
    signal
  )
}

export async function getHotelsPage(
  searchId: string,
  page: number,
  filters?: HotelFilters,
  locale?: string,
  signal?: AbortSignal
) {
  return getSearchPage(searchId, page, 20, filters, locale, signal)
}

export async function fetchAvailableFilters(searchId?: string, signal?: AbortSignal) {
  if (!searchId) return null
  return getAvailableFilters(searchId, signal)
}
