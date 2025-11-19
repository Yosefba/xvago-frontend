import React from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { PrebookResponse } from '../../../types/general';
import { BookingResponse } from '../../../types/booking-api';
import { GuestData } from '../../hooks/useBooking';
import { CustomerDetails, useBookingCreation } from '../hooks';
import { stripePromise } from '../../../lib/stripe';
import { StripePaymentForm } from './StripePaymentForm';
import { CreateBookingButton } from './CreateBookingButton';

interface CheckoutFormProps {
  customerDetails: CustomerDetails;
  prebookData: PrebookResponse | null;
  checkIn: string;
  checkOut: string;
  createBooking: (prebookId: string, guestData: GuestData) => Promise<BookingResponse>;
  onPaymentSuccess: (bookingReference: string) => void;
  onDetailsLock: () => void;
  isDetailsLocked: boolean;
  resetTrigger: number;
  onBack: () => void;
}

/**
 * Main checkout form that orchestrates booking creation and payment
 */
export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  customerDetails,
  prebookData,
  checkIn,
  checkOut,
  createBooking,
  onPaymentSuccess,
  onDetailsLock,
  isDetailsLocked,
  resetTrigger,
  onBack,
}) => {
  const {
    clientSecret,
    bookingReference,
    isCreating,
    error,
    handleCreateBooking,
  } = useBookingCreation({
    prebookId: prebookData?.prebookId || null,
    customerDetails,
    checkIn,
    checkOut,
    createBooking,
    resetTrigger,
  });

  // Lock details when booking is created successfully (when we have both clientSecret and bookingReference)
  // IMPORTANT: This must be before any early returns to follow React's rules of hooks
  React.useEffect(() => {
    if (clientSecret && bookingReference) {
      onDetailsLock();
    }
  }, [clientSecret, bookingReference, onDetailsLock]);

  // Show Stripe payment form if we have a client secret
  if (clientSecret && bookingReference) {
    return (
      <Elements
        stripe={stripePromise}
        options={{
          clientSecret,
          appearance: {
            theme: 'stripe',
            variables: {
              colorPrimary: '#2563eb',
              colorBackground: '#ffffff',
              colorText: '#1f2937',
              colorDanger: '#dc2626',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              borderRadius: '8px',
            },
          },
        }}
      >
        <StripePaymentForm
          customerDetails={customerDetails}
          prebookData={prebookData}
          bookingReference={bookingReference}
          onPaymentSuccess={onPaymentSuccess}
          showExpressCheckout={true}
        />
      </Elements>
    );
  }

  // Show button to create booking and initialize payment
  const isFormValid =
    !!customerDetails.firstName &&
    !!customerDetails.lastName &&
    !!customerDetails.email &&
    !!customerDetails.phone;

  return (
    <CreateBookingButton
      isCreating={isCreating}
      error={error}
      isFormValid={isFormValid}
      onCreateBooking={handleCreateBooking}
      onBack={onBack}
    />
  );
};
