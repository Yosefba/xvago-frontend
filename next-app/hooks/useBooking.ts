import { useState, useCallback } from 'react';
import {
  prebook,
  createBooking,
  PrebookResponse,
  RoomOccupancyConfig,
  BookingResponse,
  Guest,
} from '@/lib/api/bookings';

type BookingInput = {
  hash: string;
  roomOccupancy: RoomOccupancyConfig;
};

export interface GuestData {
  holder: Guest;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
}

/**
 * useBooking manages the hotel booking flow and Stripe payment initialization.
 * It handles:
 * - Creating a prebook with the hotel API (returns prebookId)
 * - Creating a booking with payment intent (returns clientSecret, bookingReference)
 * - Managing booking state and errors
 * - Providing reset functionality
 */
export const useBooking = () => {
  const [prebookId, setPrebookId] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [paymentIntentId, setPaymentIntentId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const prebookRate = useCallback(async (rateInput: BookingInput): Promise<PrebookResponse> => {
    console.log('[useBooking] prebook() called with hash:', rateInput.hash);
    setLoading(true);
    setError(null);

    try {
      const payload = {
        hash: rateInput.hash,
        roomOccupancy: rateInput.roomOccupancy,
      };

      console.log('[useBooking] Sending prebook request...');
      const data = await prebook(payload);
      console.log('[useBooking] Prebook data received:', data);

      if (!data.prebookId) {
        throw new Error('Invalid prebook response: missing prebookId');
      }

      // Store the prebookId for payment initialization
      setPrebookId(data.prebookId);
      console.log('[useBooking] Prebook successful, returning data');

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      console.error('[useBooking] Prebook error:', err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createBookingWithPayment = useCallback(async (prebookIdParam: string, guestData: GuestData): Promise<BookingResponse> => {
    console.log('[useBooking] createBooking() called with prebookId:', prebookIdParam);
    setLoading(true);
    setError(null);

    try {
      const payload = {
        prebookId: prebookIdParam,
        holder: guestData.holder,
        email: guestData.email,
        phone: guestData.phone,
        checkIn: guestData.checkIn,
        checkOut: guestData.checkOut,
      };

      console.log('[useBooking] Sending create-booking request...');
      const data = await createBooking(payload);
      console.log('[useBooking] Create-booking data received:', data);

      // Store payment data
      setClientSecret(data.clientSecret);
      setPaymentIntentId(data.id);
      setBookingRef(data.bookingReference);

      console.log('[useBooking] Create-booking successful, returning data');
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      console.error('[useBooking] Create-booking error:', err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setPrebookId(null);
    setClientSecret('');
    setPaymentIntentId('');
    setError(null);
    setLoading(false);
    setBookingRef(null);
  }, []);

  return {
    prebookId,
    bookingRef,
    clientSecret,
    paymentIntentId,
    loading,
    error,
    prebook: prebookRate,
    createBooking: createBookingWithPayment,
    reset,
  };
};
