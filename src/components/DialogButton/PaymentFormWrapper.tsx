import { memo, useMemo } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { Box, Typography, Alert } from '@mui/material';
import { StripeElementsOptions } from '@stripe/stripe-js';
import { stripePromise } from '../../lib/stripe';
import { PaymentForm } from '../PaymentForm';

export interface PaymentFormWrapperProps {
  clientSecret: string;
  onBack: () => void;
  onSuccess: () => void;
  bookingRef: string | null;
}

/**
 * PaymentFormWrapper initializes the Stripe Elements provider and renders
 * the payment form. It handles the Stripe configuration and provides proper
 * error boundaries for payment processing.
 */
export const PaymentFormWrapper = memo(function PaymentFormWrapper({
  clientSecret,
  onBack,
  onSuccess,
  bookingRef,
}: PaymentFormWrapperProps) {
  const stripeOptions: StripeElementsOptions = useMemo(
    () => ({
      clientSecret,
      appearance: {
        theme: 'flat',
      },
    }),
    [clientSecret]
  );

  if (!clientSecret) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">
          Payment session could not be initialized. Please try again.
        </Alert>
      </Box>
    );
  }

  return (
    <Elements stripe={stripePromise} options={stripeOptions}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Payment Details
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {bookingRef && `Booking Reference: ${bookingRef}`}
        </Typography>

        <PaymentForm onSuccess={onSuccess} onBack={onBack} bookingRef={bookingRef} />
      </Box>
    </Elements>
  );
});
