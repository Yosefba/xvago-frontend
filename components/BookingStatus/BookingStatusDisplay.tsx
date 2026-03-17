import React from 'react'
import { useTranslations } from 'next-intl'
import { Loader2, CheckCircle2, XCircle, CircleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { BookingStatus } from '../../types/booking-api'
import { cn } from '@/lib/utils'

interface BookingStatusDisplayProps {
  status: BookingStatus
  errorMessage?: string
}

const StatusCard = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div
    className={cn(
      'bg-muted/45 text-card-foreground border-border w-full rounded-2xl border',
      className
    )}
  >
    <div className="flex flex-col items-center gap-4 px-5 py-7 text-center sm:px-7">{children}</div>
  </div>
)

export const BookingStatusDisplay: React.FC<BookingStatusDisplayProps> = ({
  status,
  errorMessage,
}) => {
  const t = useTranslations('bookingStatus')
  switch (status) {
    case 'pending_payment':
      return (
        <StatusCard>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--booking-info-bg)] text-[var(--booking-info-fg)]">
            <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
          </div>
          <h2 className="text-xl leading-tight font-semibold tracking-[-0.01em]">
            {t('pending.title')}
          </h2>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            {t('pending.subtitle')}
          </p>
        </StatusCard>
      )

    case 'payment_received':
    case 'submitted':
    case 'processing':
      return (
        <StatusCard>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--booking-info-bg)] text-[var(--booking-info-fg)]">
            <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
          </div>
          <h2 className="text-xl leading-tight font-semibold tracking-[-0.01em]">
            {t('processing.title')}
          </h2>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            {t('processing.subtitle')}
          </p>
          <div className="bg-muted mt-1 h-1.5 w-full max-w-sm overflow-hidden rounded-full">
            <div className="bg-primary h-full w-1/2 animate-pulse rounded-full" />
          </div>
        </StatusCard>
      )

    case 'confirmed':
      return (
        <StatusCard>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--booking-success-bg)] text-[var(--booking-success-fg)]">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl leading-tight font-semibold tracking-[-0.01em]">
            {t('confirmed.title')}
          </h2>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed sm:text-base">
            {t('confirmed.subtitle')}
          </p>
        </StatusCard>
      )

    case 'failed':
      return (
        <StatusCard>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--booking-error-bg)] text-[var(--booking-error-fg)]">
            <XCircle className="h-9 w-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl leading-tight font-semibold tracking-[-0.01em]">
            {t('failed.title')}
          </h2>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            {t('failed.subtitle')}
          </p>
          {errorMessage && (
            <Alert variant="destructive" className="mt-1 w-full max-w-md rounded-xl text-left">
              <AlertTitle>{t('failed.details')}</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            {t('failed.help')}
          </p>
        </StatusCard>
      )

    case 'payment_failed':
      return (
        <StatusCard>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--booking-warning-bg)] text-[var(--booking-warning-fg)]">
            <CircleAlert className="h-9 w-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl leading-tight font-semibold tracking-[-0.01em]">
            {t('paymentFailed.title')}
          </h2>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            {t('paymentFailed.subtitle')}
          </p>
        </StatusCard>
      )

    default:
      return (
        <StatusCard>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--booking-info-bg)] text-[var(--booking-info-fg)]">
            <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
          </div>
          <h2 className="text-xl leading-tight font-semibold tracking-[-0.01em]">
            {t('processingGeneric')}
          </h2>
        </StatusCard>
      )
  }
}
