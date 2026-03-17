import 'server-only'

import { http } from '@/lib/api/client'
import type { GetBookingsResponse } from './bookings'
import type { FavoritesResponse } from './favorites'
import {
  BOOKINGS_PAGE_SIZE_DEFAULT,
  createBookingsQueryParams,
  type BookingsQueryParams,
} from '@/lib/query/main-queries'

async function serverGet<T>(
  path: string,
  locale: string,
  params?: Record<string, string | number>
): Promise<T> {
  const { data } = await http.get<T>(path, {
    params,
    headers: {
      'Accept-Language': locale,
    },
    cache: 'no-store',
  })

  return data
}

export async function getServerUserBookings(
  locale: string,
  params: Partial<BookingsQueryParams> = {}
): Promise<GetBookingsResponse> {
  const normalizedParams = createBookingsQueryParams(params)

  return serverGet<GetBookingsResponse>('/bookings/my-bookings', locale, {
    ...normalizedParams,
    pageSize: BOOKINGS_PAGE_SIZE_DEFAULT,
  })
}

export async function getServerAllFavorites(locale: string): Promise<FavoritesResponse> {
  return serverGet<FavoritesResponse>('/favorites/hotels', locale)
}
