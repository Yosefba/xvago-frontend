import { useState, useCallback } from 'react';
import { PrebookResponse } from '../../types/general';
import { BookingResponse } from '../../types/booking-api';

type BookingInput = { hash: string };

/**
 * useBooking manages the hotel booking flow and Stripe payment initialization.
 * It handles:
 * - Creating a prebook with the hotel API (returns prebookId)
 * - Initializing payment intent (returns clientSecret)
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

      // Store the prebookId for payment initialization
      setPrebookId(data.prebookId);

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

  const initializePayment = useCallback(async (prebookIdParam: string): Promise<BookingResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/book`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prebookId: prebookIdParam }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Payment initialization failed with status ${response.status}`;

        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }

        throw new Error(errorMessage);
      }

      const data: BookingResponse = await response.json();

      // Store payment data
      setClientSecret(data.clientSecret);
      setPaymentIntentId(data.id);
      setBookingRef(data.bookingReference);

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      console.error('Payment initialization error:', err);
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
    initializePayment,
    reset,
  };
};
