import { getAvailableFilters, getSearchPage, hotelsSearch } from '@/lib/api/hotels'
import { HotelFilters, SearchResultDto } from '@/lib/api/hotels'
import { ParsedSearchCriteria } from '@/lib/search/params'

export async function searchHotels(
  criteria: ParsedSearchCriteria,
  locale?: string
): Promise<SearchResultDto> {
  const baseResult = await hotelsSearch(
    {
      region_id: criteria.regionId,
      region_name: criteria.regionName,
      check_in: criteria.checkIn,
      check_out: criteria.checkOut,
      guests: criteria.guests,
    },
    locale
  )

  const hasFilters = Object.keys(criteria.filters).length > 0
  if (!hasFilters) {
    return baseResult
  }

  const filtered = await getSearchPage(baseResult.searchId, 1, 20, criteria.filters, locale)
  return { ...filtered, searchId: baseResult.searchId }
}

export async function getHotelsPage(
  searchId: string,
  page: number,
  filters?: HotelFilters,
  locale?: string
) {
  return getSearchPage(searchId, page, 20, filters, locale)
}

export async function fetchAvailableFilters(searchId?: string) {
  if (!searchId) return null
  return getAvailableFilters(searchId)
}
