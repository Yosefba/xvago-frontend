'use client'

import React from 'react'
import { useRouter } from '@/i18n/routing'
import { useTranslations } from 'next-intl'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useBookingStatus } from '../../../../hooks/useBookingStatus'
import { BookingStatusDisplay } from '../../../../components/BookingStatus/BookingStatusDisplay'

interface BookingConfirmationContentProps {
  bookingReference: string
}

export default function BookingConfirmationContent({
  bookingReference,
}: BookingConfirmationContentProps) {
  const t = useTranslations('pages.bookingConfirmation')
  const router = useRouter()

  const { bookingStatus, loading, error } = useBookingStatus({
    bookingReference: bookingReference || null,
    pollingInterval: 3000,
    enabled: !!bookingReference,
  })

  return (
    <div className="bg-background text-foreground relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 right-0 h-72 w-72 rounded-full bg-[var(--booking-info-bg)]/35 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[var(--booking-info-bg)]/25 blur-3xl" />
      </div>

      <div className="relative w-full max-w-2xl">
        <Card className="bg-card text-card-foreground border-border rounded-3xl border shadow-[0_24px_56px_-28px_rgba(15,23,42,0.35)]">
          <CardContent className="space-y-7 px-6 py-7 sm:px-8 sm:py-8">
            <div className="space-y-5 text-center">
              <p className="text-foreground text-[1.65rem] leading-none font-semibold tracking-tight">
                Xvago
              </p>
              <div className="space-y-3">
                <h1 className="text-foreground text-2xl leading-tight font-semibold tracking-[-0.01em] sm:text-3xl">
                  {t('title')}
                </h1>
                <Badge
                  variant="outline"
                  className="border-border bg-muted/55 mx-auto inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm"
                >
                  <span className="text-muted-foreground text-[11px] tracking-[0.08em] uppercase">
                    {t('reference')}
                  </span>
                  <span className="text-foreground font-mono text-sm font-semibold">
                    {bookingReference}
                  </span>
                </Badge>
              </div>
            </div>

            {error ? (
              <Alert variant="destructive" className="rounded-2xl text-left">
                <AlertTitle className="font-semibold">{t('unableToLoadStatus')}</AlertTitle>
                <AlertDescription className="text-sm leading-relaxed">{error}</AlertDescription>
              </Alert>
            ) : loading && !bookingStatus ? (
              <BookingStatusDisplay status="processing" />
            ) : bookingStatus ? (
              <>
                <BookingStatusDisplay
                  status={bookingStatus.status}
                  errorMessage={bookingStatus.ratehawk?.errorMessage}
                />

                {(bookingStatus.status === 'confirmed' ||
                  bookingStatus.status === 'failed' ||
                  bookingStatus.status === 'payment_failed') && (
                  <div className="text-center">
                    <Button
                      size="lg"
                      className="h-11 rounded-full px-7"
                      onClick={() => router.push('/')}
                      variant={bookingStatus.status === 'confirmed' ? 'default' : 'outline'}
                    >
                      {bookingStatus.status === 'confirmed' ? t('returnToHome') : t('backToSearch')}
                    </Button>
                  </div>
                )}
              </>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
