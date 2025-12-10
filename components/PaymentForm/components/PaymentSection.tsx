'use client';

import React from 'react';
import { PrebookResponse, BookingResponse } from '@/lib/api/bookings';
import { GuestData } from '@/hooks/useBooking';
import { CustomerDetails } from '../hooks';
import { CheckoutForm } from './CheckoutForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface PaymentSectionProps {
  rateHash: string;
  prebookData: PrebookResponse | null;
  isLoading: boolean;
  error: string | null;
  customerDetails: CustomerDetails;
  createBooking: (hash: string, prebookId: string, guestData: GuestData) => Promise<BookingResponse>;
  onPaymentSuccess: (bookingReference: string) => void;
  onDetailsLock: () => void;
  isDetailsLocked: boolean;
  resetTrigger: number;
  onBack: () => void;
}

/**
 * Component for displaying the payment section with loading and error states
 */
export const PaymentSection: React.FC<PaymentSectionProps> = ({
  rateHash,
  prebookData,
  isLoading,
  error,
  customerDetails,
  createBooking,
  onPaymentSuccess,
  onDetailsLock,
  isDetailsLocked,
  resetTrigger,
  onBack,
}) => {
  const t = useTranslations('payment.section');

  return (
    <Card className="border-border/60 bg-card mt-3">
      <CardHeader className="pb-4">
        <CardTitle className="text-foreground text-lg font-semibold">{t('title')}</CardTitle>
      </CardHeader>

      {error && (
        <Alert variant="destructive" className="mx-6 mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <CardContent>
          <div className="space-y-3">
            <div className="bg-muted/60 h-10 animate-pulse rounded-lg" />
            <div className="bg-muted/60 h-10 animate-pulse rounded-lg" />
            <div className="bg-muted/60 h-10 animate-pulse rounded-lg" />
            <div className="text-muted-foreground flex items-center gap-2 pt-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t('preparing')}</span>
            </div>
          </div>
        </CardContent>
      ) : prebookData ? (
        <CardContent>
          <CheckoutForm
            rateHash={rateHash}
            customerDetails={customerDetails}
            prebookData={prebookData}
            createBooking={createBooking}
            onPaymentSuccess={onPaymentSuccess}
            onDetailsLock={onDetailsLock}
            resetTrigger={resetTrigger}
            onBack={onBack}
          />
        </CardContent>
      ) : null}
    </Card>
  );
};
