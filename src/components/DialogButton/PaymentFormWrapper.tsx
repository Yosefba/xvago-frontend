import { Elements } from '@stripe/react-stripe-js';
import { Box, Button, Typography } from '@mui/material';
import { memo } from 'react';
import { StripeElementsOptions } from '@stripe/stripe-js';
import { stripePromise } from '../../lib/stripe';
import { PaymentForm } from '../PaymentForm';

export interface PaymentFormWrapperProps {
  clientSecret: string;
  onBack: () => void;
  onSuccess: () => void;
  bookingRef: string | null
}

/**
 * Thin wrapper that injects the Stripe `Elements` provider
 * and forwards navigation callbacks to the underlying form.
 */
export const PaymentFormWrapper = memo(function PaymentFormWrapper({
  clientSecret,
  onBack,
  onSuccess,
  bookingRef
}: PaymentFormWrapperProps) {
  const stripeOptions: StripeElementsOptions = {
    clientSecret,
    appearance: {
      theme: 'flat',
    },
  };

  return (
    <Elements stripe={stripePromise} options={stripeOptions}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Payment details
        </Typography>

        <PaymentForm
          onSuccess={onSuccess}
          onBack={onBack}
          bookingRef={bookingRef}
          // you could also expose `onCancel` if needed
        />
      </Box>
    </Elements>
  );
});
