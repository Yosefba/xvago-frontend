import { useState, useCallback } from 'react';
import { PrebookResponse, RoomOccupancyConfig } from '../../types/general';
import { BookingResponse, CreateBookingRequest, Guest } from '../../types/booking-api';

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

  const prebook = useCallback(async (rateInput: BookingInput): Promise<PrebookResponse> => {
    console.log('[useBooking] prebook() called with hash:', rateInput.hash);
    setLoading(true);
    setError(null);

    try {
      const payload = {
        hash: rateInput.hash,
        roomOccupancy: rateInput.roomOccupancy,
      };

      console.log('[useBooking] Sending prebook request...');
      const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/prebook`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      console.log('[useBooking] Prebook response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Prebook failed with status ${response.status}`;

        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }

        throw new Error(errorMessage);
      }

      const data: PrebookResponse = await response.json();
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

  const createBooking = useCallback(async (prebookIdParam: string, guestData: GuestData): Promise<BookingResponse> => {
    console.log('[useBooking] createBooking() called with prebookId:', prebookIdParam);
    setLoading(true);
    setError(null);

    try {
      const payload: CreateBookingRequest = {
        prebookId: prebookIdParam,
        holder: guestData.holder,
        email: guestData.email,
        phone: guestData.phone,
        checkIn: guestData.checkIn,
        checkOut: guestData.checkOut,
      };

      console.log('[useBooking] Sending create-booking request...');
      const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/create-booking`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      console.log('[useBooking] Create-booking response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Booking creation failed with status ${response.status}`;

        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }

        throw new Error(errorMessage);
      }

      const data: BookingResponse = await response.json();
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
    prebook,
    createBooking,
    reset,
  };
};
