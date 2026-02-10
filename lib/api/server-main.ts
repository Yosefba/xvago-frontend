import 'server-only'

import { headers } from 'next/headers'
import type { GetBookingsResponse } from './bookings'
import type { FavoritesResponse } from './favorites'
import {
  BOOKINGS_PAGE_SIZE_DEFAULT,
  createBookingsQueryParams,
  type BookingsQueryParams,
} from '@/lib/query/main-queries'

const API_BASE = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api`
  : 'http://localhost/api'

function buildApiUrl(path: string, params?: Record<string, string | number | undefined>) {
  const url = new URL(`${API_BASE}${path}`)

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) continue
      url.searchParams.set(key, String(value))
    }
  }

  return url.toString()
}

async function serverGet<T>(path: string, locale: string, params?: Record<string, string | number>) {
  const requestHeaders = await headers()
  const cookie = requestHeaders.get('cookie')

  if (!cookie) {
    throw new Error('Missing session cookie')
  }

  const response = await fetch(buildApiUrl(path, params), {
    method: 'GET',
    cache: 'no-store',
    headers: {
      cookie,
      'Accept-Language': locale,
    },
  })

  if (!response.ok) {
    throw new Error(`Server request failed: ${response.status}`)
  }

  return (await response.json()) as T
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
