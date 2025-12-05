'use client';

import React, { useState } from 'react';
import { Box, Typography, Divider, Alert } from '@mui/material';
import { ExpressCheckoutElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CustomerDetails } from '../hooks';

interface ExpressCheckoutProps {
  customerDetails: CustomerDetails;
  bookingReference: string;
  onPaymentSuccess: (bookingReference: string) => void;
}

/**
 * Component for Express Checkout (Apple Pay, Google Pay, etc.)
 */
export const ExpressCheckout: React.FC<ExpressCheckoutProps> = ({ customerDetails, bookingReference, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [isExpressCheckoutReady, setIsExpressCheckoutReady] = useState(false);

  const handleConfirm = async (event: any) => {
    if (!stripe || !elements) {
      return;
    }

    try {
      console.log('[ExpressCheckout] Confirming express payment...');

      const { error: submitError } = await elements.submit();
      if (submitError) {
        setError(submitError.message || 'An error occurred during payment');
        return;
      }

      const { error: confirmError } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/booking/${bookingReference}`,
          payment_method_data: {
            billing_details: {
              name: `${customerDetails.firstName} ${customerDetails.lastName}`,
              email: customerDetails.email,
              phone: customerDetails.phone,
            },
          },
        },
        redirect: 'if_required',
      });

      if (confirmError) {
        setError(confirmError.message || 'An error occurred during payment');
      } else {
        // Payment successful
        onPaymentSuccess(bookingReference);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
    }
  };

  const handleReady = (event: any) => {
    // Express checkout element is ready and available
    setIsExpressCheckoutReady(event.availablePaymentMethods);
  };

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <ExpressCheckoutElement
          onConfirm={handleConfirm}
          onReady={handleReady}
          options={{
            paymentMethods: {
              googlePay: 'always',
            },
          }}
        />
      </Box>

      {isExpressCheckoutReady && (
        <Divider sx={{ my: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Or pay with card
          </Typography>
        </Divider>
      )}
    </>
  );
};
