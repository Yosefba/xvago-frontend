import React from 'react';
import { useTranslations } from 'next-intl';
import { Loader2, CheckCircle2, XCircle, CircleAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { BookingStatus } from '../../types/booking-api';

interface BookingStatusDisplayProps {
  status: BookingStatus;
  errorMessage?: string;
}

const StatusCard = ({ children }: { children: React.ReactNode }) => (
  <Card className="bg-card text-card-foreground w-full max-w-xl border shadow-sm">
    <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">{children}</div>
  </Card>
);

export const BookingStatusDisplay: React.FC<BookingStatusDisplayProps> = ({ status, errorMessage }) => {
  const t = useTranslations('bookingStatus');
  switch (status) {
    case 'pending_payment':
      return (
        <StatusCard>
          <Loader2 className="text-muted-foreground h-12 w-12 animate-spin" aria-hidden="true" />
          <h2 className="text-lg font-semibold">{t('pending.title')}</h2>
          <p className="text-muted-foreground text-sm">{t('pending.subtitle')}</p>
        </StatusCard>
      );

    case 'payment_received':
    case 'submitted':
    case 'processing':
      return (
        <StatusCard>
          <Loader2 className="text-muted-foreground h-12 w-12 animate-spin" aria-hidden="true" />
          <h2 className="text-lg font-semibold">{t('processing.title')}</h2>
          <p className="text-muted-foreground text-sm">{t('processing.subtitle')}</p>
        </StatusCard>
      );

    case 'confirmed':
      return (
        <StatusCard>
          <CheckCircle2 className="h-16 w-16 text-emerald-500" aria-hidden="true" />
          <h2 className="text-xl font-semibold">{t('confirmed.title')}</h2>
          <p className="text-muted-foreground text-base">{t('confirmed.subtitle')}</p>
        </StatusCard>
      );

    case 'failed':
      return (
        <StatusCard>
          <XCircle className="text-destructive h-16 w-16" aria-hidden="true" />
          <h2 className="text-xl font-semibold">{t('failed.title')}</h2>
          <p className="text-muted-foreground text-sm">{t('failed.subtitle')}</p>
          {errorMessage && (
            <Alert variant="destructive" className="mt-2 w-full max-w-md text-left">
              <AlertTitle>{t('failed.details')}</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          <p className="text-muted-foreground text-sm">{t('failed.help')}</p>
        </StatusCard>
      );

    case 'payment_failed':
      return (
        <StatusCard>
          <CircleAlert className="h-16 w-16 text-amber-500" aria-hidden="true" />
          <h2 className="text-xl font-semibold">{t('paymentFailed.title')}</h2>
          <p className="text-muted-foreground text-sm">{t('paymentFailed.subtitle')}</p>
        </StatusCard>
      );

    default:
      return (
        <StatusCard>
          <Loader2 className="text-muted-foreground h-12 w-12 animate-spin" aria-hidden="true" />
          <h2 className="text-lg font-semibold">{t('processingGeneric')}</h2>
        </StatusCard>
      );
  }
};
