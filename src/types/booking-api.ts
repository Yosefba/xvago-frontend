export interface BookingResponse {
  clientSecret: string;
  id: string; // payment‑intent id
  bookingReference: string;
  amount?: number;
  currency?: string;
}
