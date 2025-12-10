'use client';

import React, { useState } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { PrebookResponse } from '@/lib/api/bookings';
import { CustomerDetails } from '../hooks';
import { ExpressCheckout } from './ExpressCheckout';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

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

      const { error, paymentIntent } = await stripe.confirmPayment({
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
        return;
      }

      const status = paymentIntent?.status;
      if (status === 'succeeded' || status === 'requires_capture') {
        onPaymentSuccess(bookingReference);
      } else if (status === 'processing') {
        setPaymentError('Payment is processing. We will update once completed.');
      } else if (status === 'requires_action') {
        setPaymentError('Additional authentication is required to complete payment.');
      } else {
        setPaymentError('Unable to confirm payment. Please try again.');
      }
      setIsProcessing(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setPaymentError(errorMessage);
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {showExpressCheckout && (
        <ExpressCheckout customerDetails={customerDetails} bookingReference={bookingReference} onPaymentSuccess={onPaymentSuccess} />
      )}

      <div className="border-border/60 bg-background/50 mb-4 rounded-lg border p-3">
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      {paymentError && (
        <Alert variant="destructive" className="mb-3">
          <AlertDescription>{paymentError}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={!stripe || isProcessing}>
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Pay ${prebookData?.rate.currency} ${prebookData?.rate.amount}`
        )}
      </Button>
    </form>
  );
};
