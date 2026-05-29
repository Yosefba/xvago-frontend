// lib/api/bookings.ts
import { http } from './client'

export type HotelIdentifier = string | number

// ============== TYPES ==============

export interface GetBookingsParams {
  filter?: 'all' | 'upcoming' | 'current' | 'past' | 'cancelled'
  page?: number
  pageSize?: number
  search?: string
  sortBy?: 'checkIn' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
  locale?: string
}

export interface Hotel {
  id?: number | string
  name: string
  images: string[]
  starRating: number
  address: string
  city?: string
  country?: string
}

export interface Room {
  name: string
  mealPlan?: string
}

export interface CancellationPolicy {
  startAt: string | null
  endAt: string | null
  amountCharge: string
  amountShow: string
}

export interface Cancellation {
  isCancellable: boolean
  currentCancellationCost: string
  daysUntilDeadline: number | null
  policies: CancellationPolicy[]
}

export interface BookingActions {
  canCancel: boolean
  canDownloadConfirmation: boolean
}

export interface Booking {
  bookingReference: string
  checkIn: string
  checkOut: string
  numberOfNights: number
  numberOfRooms: number
  numberOfGuests: number
  totalAmount: string
  currency: string
  isActive: boolean
  isPast: boolean
  isCurrent: boolean
  daysUntilCheckIn: number | null
  hotel: Hotel
  room: Room
  cancellation: Cancellation
  actions: BookingActions
  createdAt: string
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending_payment' | 'failed'
}

export interface BookingsSummary {
  total: number
  upcoming: number
  current: number
  past: number
  cancelled: number
}

export interface Pagination {
  page: number
  pageSize: number
  totalPages: number
  totalItems: number
}

export interface GetBookingsResponse {
  bookings: Booking[]
  pagination: Pagination
  summary: BookingsSummary
}

interface BackendBookingSummary {
  bookingId: string
  status: string
  hotelName: string | null
  hotelId: string | null
  hotelImages?: string[]
  checkin: string | null
  checkout: string | null
  price: number | null
  currency: string | null
  hotelConfirmationCode: string | null
  bookedAt: string | null
  cancelledAt: string | null
  refundAmount: number | null
  guestName: string | null
  cancellationSummary: Record<string, unknown> | null
}

interface BackendBookingsResponse {
  bookings: BackendBookingSummary[]
}

export interface CancelBookingResponse {
  success: boolean
  bookingReference: string
  status: string
  refund: {
    amount: string
    currency: string
    status: 'processed' | 'pending_manual_review' | 'not_applicable'
  }
  message: string
}

// ============== API FUNCTIONS ==============

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null

  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function getDaysBetween(start: string | null, end: string | null): number {
  const startDate = parseDate(start)
  const endDate = parseDate(end)
  if (!startDate || !endDate) return 0

  const diffMs = endDate.getTime() - startDate.getTime()
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)))
}

function getDaysUntil(date: string | null): number | null {
  const target = parseDate(date)
  if (!target) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)

  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

function normalizeBookingStatus(status: string): Booking['status'] {
  const normalized = status.trim().toLowerCase()

  if (normalized.includes('cancel')) return 'cancelled'
  if (normalized.includes('pending')) return 'pending_payment'
  if (normalized.includes('fail')) return 'failed'
  if (normalized.includes('complete')) return 'completed'

  return 'confirmed'
}

function mapBackendBooking(booking: BackendBookingSummary): Booking {
  const checkIn = booking.checkin ?? ''
  const checkOut = booking.checkout ?? ''
  const daysUntilCheckIn = getDaysUntil(checkIn)
  const checkInDate = parseDate(checkIn)
  const checkOutDate = parseDate(checkOut)
  const now = new Date()
  const status = normalizeBookingStatus(booking.status)
  const isCancelled = status === 'cancelled'
  const isCurrent =
    !isCancelled && Boolean(checkInDate && checkOutDate && checkInDate <= now && now < checkOutDate)
  const isPast = !isCancelled && Boolean(checkOutDate && checkOutDate < now)

  return {
    bookingReference: booking.bookingId,
    checkIn,
    checkOut,
    numberOfNights: getDaysBetween(checkIn, checkOut),
    numberOfRooms: 1,
    numberOfGuests: 1,
    totalAmount: String(booking.price ?? 0),
    currency: booking.currency ?? 'USD',
    isActive: !isCancelled && !isPast,
    isPast,
    isCurrent,
    daysUntilCheckIn: daysUntilCheckIn !== null && daysUntilCheckIn >= 0 ? daysUntilCheckIn : null,
    hotel: {
      id: booking.hotelId ?? undefined,
      name: booking.hotelName ?? 'Hotel booking',
      images: booking.hotelImages ?? [],
      starRating: 0,
      address: '',
    },
    room: {
      name: booking.hotelConfirmationCode
        ? `Confirmation ${booking.hotelConfirmationCode}`
        : 'Room details pending',
    },
    cancellation: {
      isCancellable: false,
      currentCancellationCost: '0',
      daysUntilDeadline: null,
      policies: [],
    },
    actions: {
      canCancel: false,
      canDownloadConfirmation: false,
    },
    createdAt: booking.bookedAt ?? booking.cancelledAt ?? '',
    status: isPast ? 'completed' : status,
  }
}

function bookingMatchesSearch(booking: Booking, search: string): boolean {
  const normalizedSearch = search.trim().toLowerCase()
  if (!normalizedSearch) return true

  return [booking.bookingReference, booking.hotel.name, booking.room.name, booking.status].some(
    value => value.toLowerCase().includes(normalizedSearch)
  )
}

function bookingMatchesFilter(booking: Booking, filter: GetBookingsParams['filter']): boolean {
  switch (filter) {
    case 'upcoming':
      return booking.isActive && !booking.isCurrent && booking.status === 'confirmed'
    case 'current':
      return booking.isCurrent
    case 'past':
      return booking.isPast || booking.status === 'completed'
    case 'cancelled':
      return booking.status === 'cancelled'
    case 'all':
    default:
      return true
  }
}

function buildSummary(bookings: Booking[]): BookingsSummary {
  return {
    total: bookings.length,
    upcoming: bookings.filter(booking => bookingMatchesFilter(booking, 'upcoming')).length,
    current: bookings.filter(booking => bookingMatchesFilter(booking, 'current')).length,
    past: bookings.filter(booking => bookingMatchesFilter(booking, 'past')).length,
    cancelled: bookings.filter(booking => bookingMatchesFilter(booking, 'cancelled')).length,
  }
}

function applyBookingsView(bookings: Booking[], params: GetBookingsParams): GetBookingsResponse {
  const page = Math.max(1, params.page ?? 1)
  const pageSize = Math.max(1, params.pageSize ?? 10)
  const searchFiltered = bookings.filter(booking =>
    bookingMatchesSearch(booking, params.search ?? '')
  )
  const summary = buildSummary(searchFiltered)
  const filtered = searchFiltered.filter(booking =>
    bookingMatchesFilter(booking, params.filter ?? 'all')
  )
  const start = (page - 1) * pageSize
  const pagedBookings = filtered.slice(start, start + pageSize)
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))

  return {
    bookings: pagedBookings,
    pagination: {
      page,
      pageSize,
      totalPages,
      totalItems: filtered.length,
    },
    summary,
  }
}

export async function getUserBookings(
  params: GetBookingsParams = {}
): Promise<GetBookingsResponse> {
  const { locale, ...viewParams } = params
  const { data } = await http.get<BackendBookingsResponse>('/bookings/me', {
    headers: locale ? { 'Accept-Language': locale } : undefined,
  })

  return applyBookingsView(data.bookings.map(mapBackendBooking), viewParams)
}

export async function cancelBooking(bookingReference: string): Promise<CancelBookingResponse> {
  const { data } = await http.post<CancelBookingResponse>(`/bookings/${bookingReference}/cancel`)
  return data
}

export interface VoucherResponse {
  voucherUrl: string
  expiresIn: number
  generatedAt: string
}

export async function downloadReceipt(bookingReference: string): Promise<Blob> {
  const { data }: { data: Blob } = await http.get<Blob>(`/bookings/${bookingReference}/receipt`, {
    responseType: 'blob',
  })
  return data
}

export async function downloadVoucher(bookingReference: string): Promise<VoucherResponse> {
  const { data } = await http.get<VoucherResponse>(`/bookings/${bookingReference}/voucher`)
  return data
}

// ============== PREBOOK & BOOKING CREATION ==============

export interface RoomOccupancy {
  adults: number
  children: number[]
}

export type RoomOccupancyConfig = RoomOccupancy[]

export interface TaxNotIncluded {
  name: string
  amount: string
  currency: string
}

export interface CancellationPolicySummary {
  startAt: string | null
  endAt: string | null
  amountCharge: string
  amountShow: string
}

export interface PrebookResponse {
  // Unique ID to retrieve cached rate
  prebookId: string

  // Display information
  rate: {
    amount: string
    currency: string
    roomName: string
    meal: string
    hasBreakfast: boolean
    priceChanged: boolean
    taxesNotIncluded: TaxNotIncluded[]
  }

  // Cancellation info
  cancellation: {
    freeCancellationBefore: string | null
    policies: CancellationPolicySummary[]
  }

  // Metadata
  expiresAt: string
  expiresInMinutes: number
}

export interface PrebookRequest {
  hash: string
  expectedHid?: HotelIdentifier
}

// ============== PREBOOK INFO (Fast endpoint) ==============

export interface RoomOccupancyGuest {
  adults: number
  children: number[]
}

export interface PrebookInfoHotel {
  hid: HotelIdentifier
  name: string
  address: string | null
  starRating: number
  image: string | null
}

export interface PrebookInfoMetadata {
  checkIn: string
  checkOut: string
  guests: RoomOccupancyGuest[]
}

export interface PrebookInfoResponse {
  valid: boolean
  hotel: PrebookInfoHotel
  metadata: PrebookInfoMetadata
}

export interface PrebookInfoRequest {
  hash: string
  expectedHid: HotelIdentifier
}

export interface PrebookInfoError {
  code: 'RATE_EXPIRED' | 'HID_MISMATCH' | 'HOTEL_NOT_FOUND'
  message: string
}

export interface Guest {
  firstName: string
  lastName: string
}

export interface CreateBookingRequest {
  hash: string
  prebookId: string
  holder: Guest
  email: string
  phone: string
}

export interface BookingResponse {
  clientSecret: string
  id: string // payment‑intent id
  bookingReference: string
  amount?: number
  currency?: string
}

export async function prebook(request: PrebookRequest): Promise<PrebookResponse> {
  const { data } = await http.post<PrebookResponse>('/hotels/prebook', request)
  return data
}

export async function prebookInfo(request: PrebookInfoRequest): Promise<PrebookInfoResponse> {
  const { data } = await http.post<PrebookInfoResponse>('/hotels/prebook-info', request)
  return data
}

export async function createBooking(request: CreateBookingRequest): Promise<BookingResponse> {
  const { data } = await http.post<BookingResponse>('/hotels/create-booking', request)
  return data
}
