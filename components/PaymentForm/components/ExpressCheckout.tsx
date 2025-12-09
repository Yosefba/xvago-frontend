'use client';

import React, { useState } from 'react';
import { ExpressCheckoutElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CustomerDetails } from '../hooks';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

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

  const handleConfirm = async () => {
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

  const handleReady = (event: { availablePaymentMethods?: unknown }) => {
    // Express checkout element is ready and available
    setIsExpressCheckoutReady(!!event.availablePaymentMethods);
  };

  return (
    <>
      {error && (
        <Alert variant="destructive" className="mb-3">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="mb-3">
        <ExpressCheckoutElement
          onConfirm={handleConfirm}
          onReady={handleReady}
          options={{
            paymentMethods: {
              googlePay: 'always',
            },
          }}
        />
      </div>

      {isExpressCheckoutReady && (
        <div className="my-4 flex items-center gap-3 text-sm text-muted-foreground">
          <Separator className="flex-1" />
          <span className="whitespace-nowrap">Or pay with card</span>
          <Separator className="flex-1" />
        </div>
      )}
    </>
  );
};
