import { queryOptions } from '@tanstack/react-query'
import type { GetBookingsParams } from '@/lib/api/bookings'

export type BookingsFilter = NonNullable<GetBookingsParams['filter']>

export interface BookingsQueryParams {
  filter: BookingsFilter
  page: number
  search: string
}

export const BOOKINGS_FILTER_DEFAULT: BookingsFilter = 'all'
export const BOOKINGS_PAGE_DEFAULT = 1
export const BOOKINGS_SEARCH_DEFAULT = ''
export const BOOKINGS_PAGE_SIZE_DEFAULT = 10
export const BOOKINGS_STALE_TIME = 5 * 60 * 1000
export const BOOKINGS_GC_TIME = 10 * 60 * 1000

export function createBookingsQueryParams(
  params: Partial<BookingsQueryParams> = {}
): BookingsQueryParams {
  return {
    filter: params.filter ?? BOOKINGS_FILTER_DEFAULT,
    page: params.page ?? BOOKINGS_PAGE_DEFAULT,
    search: params.search ?? BOOKINGS_SEARCH_DEFAULT,
  }
}

export function bookingsQueryKey(params: Partial<BookingsQueryParams> = {}) {
  const normalized = createBookingsQueryParams(params)
  return ['bookings', normalized.filter, normalized.page, normalized.search] as const
}

export const FAVORITES_STALE_TIME = 5 * 60 * 1000
export const FAVORITES_GC_TIME = 10 * 60 * 1000

export function favoritesQueryKey() {
  return ['favorites', 'all'] as const
}

export function bookingsListQueryOptions<TData>(
  params: Partial<BookingsQueryParams>,
  queryFn: () => Promise<TData>
) {
  return queryOptions({
    queryKey: bookingsQueryKey(params),
    queryFn,
    staleTime: BOOKINGS_STALE_TIME,
    gcTime: BOOKINGS_GC_TIME,
  })
}

export function favoritesListQueryOptions<TData>(queryFn: () => Promise<TData>) {
  return queryOptions({
    queryKey: favoritesQueryKey(),
    queryFn,
    staleTime: FAVORITES_STALE_TIME,
    gcTime: FAVORITES_GC_TIME,
  })
}
