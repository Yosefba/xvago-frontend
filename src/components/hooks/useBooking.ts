import { useState, useCallback } from 'react';
import { ApiRate, BookingResponse } from '../../types/booking-api';

interface BookingState {
  clientSecret: string;
  paymentIntentId: string;
  loading: boolean;
  error: string | null;
  bookingRef: string | null;
}

interface BookingResult {
  clientSecret: string;
  id: string;
}

/**
 * useBooking manages the hotel booking flow and Stripe payment initialization.
 * It handles:
 * - Creating a booking with the hotel API
 * - Initializing Stripe payment intent
 * - Managing booking state and errors
 * - Providing reset functionality
 */
export const useBooking = () => {
  const [clientSecret, setClientSecret] = useState<string>('');
  const [paymentIntentId, setPaymentIntentId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const book = useCallback(async (rate: ApiRate): Promise<BookingResult> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_REACT_APP_API_URL}/api/booking/book`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rate }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Booking failed with status ${response.status}`;

        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }

        throw new Error(errorMessage);
      }

      const data: BookingResponse = await response.json();

      if (!data.clientSecret || !data.id) {
        throw new Error('Invalid booking response: missing required fields');
      }

      setBookingRef(data.bookingReference);
      setClientSecret(data.clientSecret);
      setPaymentIntentId(data.id);

      return {
        clientSecret: data.clientSecret,
        id: data.id,
      };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      console.error('Booking error:', err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setClientSecret('');
    setPaymentIntentId('');
    setError(null);
    setLoading(false);
    setBookingRef(null);
  }, []);

  return {
    bookingRef,
    clientSecret,
    paymentIntentId,
    loading,
    error,
    book,
    reset,
  };
};
