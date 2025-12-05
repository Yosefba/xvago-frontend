'use client';

import React, { useState } from 'react';
import { Box, Button, CircularProgress, Alert } from '@mui/material';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { PrebookResponse } from '@/lib/api/bookings';
import { CustomerDetails } from '../hooks';
import { ExpressCheckout } from './ExpressCheckout';

interface StripePaymentFormProps {
  customerDetails: CustomerDetails;
  prebookData: PrebookResponse | null;
  bookingReference: string;
  onPaymentSuccess: (bookingReference: string) => void;
  showExpressCheckout?: boolean;
}

/**
 * Stripe payment form component that handles payment submission
 */
export const StripePaymentForm: React.FC<StripePaymentFormProps> = ({
  customerDetails,
  prebookData,
  bookingReference,
  onPaymentSuccess,
  showExpressCheckout = true,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setPaymentError(null);

    try {
      console.log('[StripePaymentForm] Confirming payment...');

      const { error } = await stripe.confirmPayment({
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

      if (error) {
        setPaymentError(error.message || 'An error occurred during payment');
        setIsProcessing(false);
      } else {
        // Payment successful
        onPaymentSuccess(bookingReference);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setPaymentError(errorMessage);
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {showExpressCheckout && (
        <ExpressCheckout
          customerDetails={customerDetails}
          bookingReference={bookingReference}
          onPaymentSuccess={onPaymentSuccess}
        />
      )}

      <Box sx={{ mb: 3 }}>
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </Box>

      {paymentError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {paymentError}
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        disabled={!stripe || isProcessing}
        sx={{
          py: 1.5,
          fontSize: '1rem',
          fontWeight: 600,
          textTransform: 'none',
          borderRadius: 2,
          backgroundColor: '#2563eb',
          '&:hover': {
            backgroundColor: '#1d4ed8',
          },
        }}
      >
        {isProcessing ? (
          <>
            <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
            Processing...
          </>
        ) : (
          `Pay ${prebookData?.rate.currency} ${prebookData?.rate.amount}`
        )}
      </Button>
    </form>
  );
};
