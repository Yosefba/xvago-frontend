// lib/api/bookings.ts
import { http } from './client';

// ============== TYPES ==============

export interface GetBookingsParams {
  filter?: 'all' | 'upcoming' | 'current' | 'past';
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: 'checkIn' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface Hotel {
  name: string;
  images: string[];
  starRating: number;
  address: string;
  city?: string;
  country?: string;
}

export interface Room {
  name: string;
  mealPlan?: string;
}

export interface CancellationPolicy {
  startAt: string | null;
  endAt: string | null;
  amountCharge: string;
  amountShow: string;
}

export interface Cancellation {
  isCancellable: boolean;
  currentCancellationCost: string;
  daysUntilDeadline: number | null;
  policies: CancellationPolicy[];
}

export interface BookingActions {
  canCancel: boolean;
  canDownloadConfirmation: boolean;
}

export interface Booking {
  bookingReference: string;
  checkIn: string;
  checkOut: string;
  numberOfNights: number;
  numberOfRooms: number;
  numberOfGuests: number;
  totalAmount: string;
  currency: string;
  isActive: boolean;
  isPast: boolean;
  isCurrent: boolean;
  daysUntilCheckIn: number | null;
  hotel: Hotel;
  room: Room;
  cancellation: Cancellation;
  actions: BookingActions;
  createdAt: string;
}

export interface BookingsSummary {
  total: number;
  upcoming: number;
  current: number;
  past: number;
}

export interface Pagination {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export interface GetBookingsResponse {
  bookings: Booking[];
  pagination: Pagination;
  summary: BookingsSummary;
}

export interface CancelBookingResponse {
  success: boolean;
  bookingReference: string;
  status: string;
  refund: {
    amount: string;
    currency: string;
    status: 'processed' | 'pending_manual_review' | 'not_applicable';
  };
  message: string;
}

// ============== API FUNCTIONS ==============

export async function getUserBookings(params: GetBookingsParams = {}): Promise<GetBookingsResponse> {
  const queryParams = new URLSearchParams();

  if (params.filter) queryParams.append('filter', params.filter);
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
  if (params.search) queryParams.append('search', params.search);
  if (params.sortBy) queryParams.append('sortBy', params.sortBy);
  if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

  const { data } = await http.get<GetBookingsResponse>(`/bookings/my-bookings?${queryParams.toString()}`);

  return data;
}

export async function cancelBooking(bookingReference: string): Promise<CancelBookingResponse> {
  const { data } = await http.post<CancelBookingResponse>(`/bookings/${bookingReference}/cancel`);
  return data;
}

export interface VoucherResponse {
  voucherUrl: string;
  expiresIn: number;
  generatedAt: string;
}

export async function downloadReceipt(bookingReference: string): Promise<Blob> {
  const { data } = await http.get(`/bookings/${bookingReference}/receipt`, {
    responseType: 'blob',
  });
  return data;
}

export async function downloadVoucher(bookingReference: string): Promise<VoucherResponse> {
  const { data } = await http.get<VoucherResponse>(`/bookings/${bookingReference}/voucher`);
  return data;
}

// ============== PREBOOK & BOOKING CREATION ==============

export interface RoomOccupancy {
  adults: number;
  children: number[];
}

export type RoomOccupancyConfig = RoomOccupancy[];

export interface TaxNotIncluded {
  name: string;
  amount: string;
  currency: string;
}

export interface CancellationPolicySummary {
  startAt: string | null;
  endAt: string | null;
  amountCharge: string;
  amountShow: string;
}

export interface PrebookResponse {
  // Unique ID to retrieve cached rate
  prebookId: string;

  // Display information
  rate: {
    amount: string;
    currency: string;
    roomName: string;
    meal: string;
    hasBreakfast: boolean;
    priceChanged: boolean;
    taxesNotIncluded: TaxNotIncluded[];
  };

  // Hotel information
  hotel: {
    name: string;
    address: string | null;
    starRating: number;
    image: string | null;
  };

  // Cancellation info
  cancellation: {
    freeCancellationBefore: string | null;
    policies: CancellationPolicySummary[];
  };

  // Metadata
  expiresAt: string;
  expiresInMinutes: number;
}

export interface PrebookRequest {
  hash: string;
  roomOccupancy: RoomOccupancyConfig;
}

export interface Guest {
  firstName: string;
  lastName: string;
}

export interface CreateBookingRequest {
  prebookId: string;
  holder: Guest;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
}

export interface BookingResponse {
  clientSecret: string;
  id: string; // payment‑intent id
  bookingReference: string;
  amount?: number;
  currency?: string;
}

export async function prebook(request: PrebookRequest): Promise<PrebookResponse> {
  const { data } = await http.post<PrebookResponse>('/hotels/prebook', request);
  return data;
}

export async function createBooking(request: CreateBookingRequest): Promise<BookingResponse> {
  const { data } = await http.post<BookingResponse>('/hotels/create-booking', request);
  return data;
}
