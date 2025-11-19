import { useState, useEffect } from 'react';
import { BookingResponse, Guest } from '../../../types/booking-api';
import { GuestData } from '../../hooks/useBooking';
import { CustomerDetails } from './useCustomerDetails';

interface UseBookingCreationParams {
  prebookId: string | null;
  customerDetails: CustomerDetails;
  checkIn: string;
  checkOut: string;
  createBooking: (prebookId: string, guestData: GuestData) => Promise<BookingResponse>;
  resetTrigger: number;
}

interface UseBookingCreationReturn {
  clientSecret: string;
  bookingReference: string;
  isCreating: boolean;
  error: string | null;
  handleCreateBooking: () => Promise<void>;
}

/**
 * Custom hook to handle booking creation and payment initialization
 */
export const useBookingCreation = ({
  prebookId,
  customerDetails,
  checkIn,
  checkOut,
  createBooking,
  resetTrigger,
}: UseBookingCreationParams): UseBookingCreationReturn => {
  const [clientSecret, setClientSecret] = useState<string>('');
  const [bookingReference, setBookingReference] = useState<string>('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset payment state when resetTrigger changes (when details are unlocked)
  useEffect(() => {
    setClientSecret('');
    setBookingReference('');
    setError(null);
  }, [resetTrigger]);

  const handleCreateBooking = async () => {
    if (!prebookId) {
      return;
    }

    if (!customerDetails.firstName || !customerDetails.lastName || !customerDetails.email || !customerDetails.phone) {
      setError('Please fill in all required fields');
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      // Build guest data
      const holder: Guest = {
        firstName: customerDetails.firstName,
        lastName: customerDetails.lastName,
      };

      const guestData: GuestData = {
        holder,
        email: customerDetails.email,
        phone: customerDetails.phone,
        checkIn,
        checkOut,
      };

      console.log('[useBookingCreation] Creating booking...');
      const bookingResponse = await createBooking(prebookId, guestData);

      setClientSecret(bookingResponse.clientSecret);
      setBookingReference(bookingResponse.bookingReference);

      console.log('[useBookingCreation] Booking created successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create booking';
      setError(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  return {
    clientSecret,
    bookingReference,
    isCreating,
    error,
    handleCreateBooking,
  };
};
