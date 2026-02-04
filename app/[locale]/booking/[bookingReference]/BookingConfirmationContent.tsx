'use client'

import React, { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useRouter } from '@/i18n/routing'
import { useTranslations } from 'next-intl'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useBookingStatus } from '../../../../hooks/useBookingStatus'
import { BookingStatusDisplay } from '../../../../components/BookingStatus/BookingStatusDisplay'

export default function BookingConfirmationContent() {
  const t = useTranslations('pages.bookingConfirmation')
  const params = useParams()
  const router = useRouter()
  const bookingReference = params.bookingReference as string

  const { bookingStatus, loading, error } = useBookingStatus({
    bookingReference: bookingReference || null,
    pollingInterval: 3000,
    enabled: !!bookingReference,
  })

  useEffect(() => {
    if (!bookingReference) {
      router.push('/')
    }
  }, [bookingReference, router])

  if (!bookingReference) {
    return null
  }

  return (
    <div className="bg-background text-foreground flex min-h-screen items-center justify-center px-3 py-10">
      <div className="w-full max-w-2xl">
        <Card className="bg-card text-card-foreground border shadow-sm">
          <CardHeader className="space-y-3 text-center">
            <CardTitle className="text-xl font-semibold tracking-tight">{t('title')}</CardTitle>
            <Badge
              variant="outline"
              className="mx-auto flex items-center gap-2 rounded-full px-3 py-1 text-sm"
            >
              <span className="text-muted-foreground text-[11px] tracking-[0.08em] uppercase">
                {t('reference')}
              </span>
              <span className="text-foreground font-mono text-sm font-semibold">
                {bookingReference}
              </span>
            </Badge>
          </CardHeader>

          <CardContent className="mt-2 space-y-6">
            {error ? (
              <Alert variant="destructive" className="text-left">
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
                      className="px-6"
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
