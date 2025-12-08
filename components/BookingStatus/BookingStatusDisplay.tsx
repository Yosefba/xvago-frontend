import React from 'react';
import { Loader2, CheckCircle2, XCircle, CircleAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { BookingStatus } from '../../types/booking-api';

interface BookingStatusDisplayProps {
  status: BookingStatus;
  errorMessage?: string;
}

const StatusCard = ({ children }: { children: React.ReactNode }) => (
  <Card className="w-full max-w-xl border bg-card text-card-foreground shadow-sm">
    <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">{children}</div>
  </Card>
);

export const BookingStatusDisplay: React.FC<BookingStatusDisplayProps> = ({ status, errorMessage }) => {
  switch (status) {
    case 'pending_payment':
      return (
        <StatusCard>
          <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Waiting for payment...</h2>
          <p className="text-sm text-muted-foreground">Please complete the payment to confirm your booking.</p>
        </StatusCard>
      );

    case 'payment_received':
    case 'submitted':
    case 'processing':
      return (
        <StatusCard>
          <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Confirming your booking...</h2>
          <p className="text-sm text-muted-foreground">Please wait while we process your reservation. This may take a few moments.</p>
        </StatusCard>
      );

    case 'confirmed':
      return (
        <StatusCard>
          <CheckCircle2 className="h-16 w-16 text-emerald-500" aria-hidden="true" />
          <h2 className="text-xl font-semibold">Booking Confirmed!</h2>
          <p className="text-base text-muted-foreground">Your booking has been successfully confirmed. You will receive a confirmation email shortly.</p>
        </StatusCard>
      );

    case 'failed':
      return (
        <StatusCard>
          <XCircle className="h-16 w-16 text-destructive" aria-hidden="true" />
          <h2 className="text-xl font-semibold">Booking Failed</h2>
          <p className="text-sm text-muted-foreground">We encountered an issue while processing your booking.</p>
          {errorMessage && (
            <Alert variant="destructive" className="mt-2 w-full max-w-md text-left">
              <AlertTitle>Details</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          <p className="text-sm text-muted-foreground">Please contact support for assistance.</p>
        </StatusCard>
      );

    case 'payment_failed':
      return (
        <StatusCard>
          <CircleAlert className="h-16 w-16 text-amber-500" aria-hidden="true" />
          <h2 className="text-xl font-semibold">Payment Failed</h2>
          <p className="text-sm text-muted-foreground">Your payment could not be processed. Please try again.</p>
        </StatusCard>
      );

    default:
      return (
        <StatusCard>
          <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Processing...</h2>
        </StatusCard>
      );
  }
};
