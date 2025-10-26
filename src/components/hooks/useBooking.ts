import { useState, useCallback } from 'react';
import { PrebookResponse } from '../../types/general';

interface BookingState {
  clientSecret: string;
  paymentIntentId: string;
  loading: boolean;
  error: string | null;
  bookingRef: string | null;
}

type BookingInput = { hash: string };

/**
 * useBooking manages the hotel booking flow and Stripe payment initialization.
 * It handles:
 * - Creating a booking with the hotel API ( hash)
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

  const prebook = useCallback(async (rateInput: BookingInput): Promise<PrebookResponse> => {
    setLoading(true);
    setError(null);

    try {
      const payload = { hash: rateInput.hash };

      const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/prebook`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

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

      if (!data.prebookId) {
        throw new Error('Invalid prebook response: missing prebookId');
      }

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      console.error('Prebook error:', err);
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
    prebook,
    reset,
  };
};
