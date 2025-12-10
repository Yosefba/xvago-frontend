'use client';

import React, { useState } from 'react';
import { ExpressCheckoutElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CustomerDetails } from '../hooks';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useTranslations } from 'next-intl';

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
  const t = useTranslations('payment.expressCheckout');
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
        setError(submitError.message || t('error.generic'));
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
        setError(confirmError.message || t('error.generic'));
      } else {
        // Payment successful
        onPaymentSuccess(bookingReference);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('error.generic');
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
        <div className="text-muted-foreground my-4 flex items-center gap-3 text-sm">
          <Separator className="flex-1" />
          <span className="whitespace-nowrap">{t('orPayWithCard')}</span>
          <Separator className="flex-1" />
        </div>
      )}
    </>
  );
};
