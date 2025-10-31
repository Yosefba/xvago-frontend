import { useState, useEffect, useCallback } from 'react';
import { BookingStatusResponse } from '../../types/booking-api';

interface UseBookingStatusOptions {
  bookingReference: string | null;
  pollingInterval?: number; // milliseconds, default 3000
  enabled?: boolean; // whether to start polling
}

/**
 * useBookingStatus polls the backend for booking status updates.
 * It automatically starts polling when enabled and stops when the booking
 * reaches a terminal state (confirmed or failed).
 */
export const useBookingStatus = ({
  bookingReference,
  pollingInterval = 3000,
  enabled = true,
}: UseBookingStatusOptions) => {
  const [bookingStatus, setBookingStatus] = useState<BookingStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBookingStatus = useCallback(async () => {
    if (!bookingReference) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/booking/${bookingReference}/status`,
        {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Failed to fetch booking status: ${response.status}`;

        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }

        throw new Error(errorMessage);
      }

      const data: BookingStatusResponse = await response.json();
      setBookingStatus(data);

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      console.error('[useBookingStatus] Error fetching booking status:', err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [bookingReference]);

  // Polling effect
  useEffect(() => {
    if (!enabled || !bookingReference) {
      return;
    }

    // Fetch immediately
    fetchBookingStatus();

    // Set up polling interval
    const interval = setInterval(async () => {
      const status = await fetchBookingStatus();

      // Stop polling if terminal state reached
      if (status && (status.status === 'confirmed' || status.status === 'failed' || status.status === 'payment_failed')) {
        clearInterval(interval);
      }
    }, pollingInterval);

    return () => clearInterval(interval);
  }, [bookingReference, enabled, pollingInterval, fetchBookingStatus]);

  return {
    bookingStatus,
    loading,
    error,
    refetch: fetchBookingStatus,
  };
};
