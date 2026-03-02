import { getAvailableFilters, getSearchPage, hotelsSearch } from '@/lib/api/hotels'
import { destinationSearch, getDestinationSearchPage } from '@/lib/api/destinations'
import type { HotelFilters, SearchResultDto } from '@/lib/api/hotels'
import type { ParsedSearchCriteria, ParsedDestinationSearchCriteria } from '@/lib/search/params'

export async function searchHotels(
  criteria: ParsedSearchCriteria,
  locale?: string,
  currency?: string,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  const baseResult = await hotelsSearch(
    {
      region_id: criteria.regionId,
      region_name: criteria.regionName,
      check_in: criteria.checkIn,
      check_out: criteria.checkOut,
      guests: criteria.guests,
    },
    locale,
    currency,
    undefined,
    signal
  )

  const hasFilters = Object.keys(criteria.filters).length > 0
  if (!hasFilters) {
    return baseResult
  }

  const filtered = await getSearchPage(baseResult.searchId, 1, 20, criteria.filters, locale, currency, signal)
  return {
    ...filtered,
    searchId: baseResult.searchId,
    effectiveCurrency: filtered.effectiveCurrency ?? baseResult.effectiveCurrency,
    currencySource: filtered.currencySource ?? baseResult.currencySource,
  }
}

export async function searchDestinationHotels(
  criteria: ParsedDestinationSearchCriteria,
  locale?: string,
  currency?: string,
  signal?: AbortSignal
): Promise<SearchResultDto> {
  const baseResult = await destinationSearch(
    {
      destination_id: criteria.destinationId,
      destination_name_localized: criteria.destinationName,
      check_in: criteria.checkIn,
      check_out: criteria.checkOut,
      guests: criteria.guests,
    },
    locale,
    currency,
    signal
  )

  const hasFilters = Object.keys(criteria.filters).length > 0
  if (!hasFilters) {
    return baseResult
  }

  const filtered = await getDestinationSearchPage(
    baseResult.searchId,
    1,
    20,
    criteria.filters,
    locale,
    currency,
    signal
  )
  return {
    ...filtered,
    searchId: baseResult.searchId,
    effectiveCurrency: filtered.effectiveCurrency ?? baseResult.effectiveCurrency,
    currencySource: filtered.currencySource ?? baseResult.currencySource,
  }
}

export async function getHotelsPage(
  searchId: string,
  page: number,
  filters?: HotelFilters,
  locale?: string,
  currency?: string,
  signal?: AbortSignal
) {
  return getSearchPage(searchId, page, 20, filters, locale, currency, signal)
}

export async function fetchAvailableFilters(searchId?: string, signal?: AbortSignal) {
  if (!searchId) return null
  return getAvailableFilters(searchId, signal)
}
