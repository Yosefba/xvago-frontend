import 'server-only'

import type { GetBookingsResponse } from './bookings'
import {
  BOOKINGS_PAGE_SIZE_DEFAULT,
  createBookingsQueryParams,
  type BookingsQueryParams,
} from '@/lib/query/main-queries'

export async function getServerUserBookings(
  locale: string,
  params: Partial<BookingsQueryParams> = {}
): Promise<GetBookingsResponse> {
  const normalizedParams = createBookingsQueryParams(params)

  const { getUserBookings } = await import('./bookings')
  return getUserBookings({
    ...normalizedParams,
    locale,
    pageSize: BOOKINGS_PAGE_SIZE_DEFAULT,
  })
}
