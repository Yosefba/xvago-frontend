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

export async function getUserBookings(
  params: GetBookingsParams = {}
): Promise<GetBookingsResponse> {
  const { data } = await http.get<GetBookingsResponse>('/bookings/my-bookings', {
    params: {
      filter: params.filter,
      page: params.page,
      pageSize: params.pageSize,
      search: params.search,
      sortBy: params.sortBy,
      sortOrder: params.sortOrder,
    },
  })

  return data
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
