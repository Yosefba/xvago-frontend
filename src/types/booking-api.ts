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

export type BookingStatus =
  | 'pending_payment'
  | 'payment_received'
  | 'submitted'
  | 'processing'
  | 'confirmed'
  | 'failed'
  | 'payment_failed';

export interface BookingStatusResponse {
  status: BookingStatus;
  bookingReference: string;
  holder?: Guest;
  email?: string;
  phone?: string;
  checkIn?: string;
  checkOut?: string;
  ratehawk?: {
    errorMessage?: string;
    bookingId?: string;
  };
}
