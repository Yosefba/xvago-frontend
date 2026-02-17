'use client'

import React from 'react'
import { PrebookResponse, BookingResponse } from '@/lib/api/bookings'
import { GuestData } from '@/hooks/useBooking'
import { CustomerDetails } from '../hooks'
import { CheckoutForm } from './CheckoutForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Loader2, AlertTriangle, Clock, AlertCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

type ErrorCode = 'RATE_EXPIRED' | 'HID_MISMATCH' | 'HOTEL_NOT_FOUND' | null

interface PaymentSectionProps {
  rateHash: string
  prebookData: PrebookResponse | null
  isLoading: boolean
  error: string | null
  errorCode?: ErrorCode
  customerDetails: CustomerDetails
  createBooking: (hash: string, prebookId: string, guestData: GuestData) => Promise<BookingResponse>
  onPaymentSuccess: (bookingReference: string) => void
  onDetailsLock: () => void
  resetTrigger: number
  onBack: () => void
}

/**
 * Component for displaying the payment section with loading and error states
 */
export const PaymentSection: React.FC<PaymentSectionProps> = ({
  rateHash,
  prebookData,
  isLoading,
  error,
  errorCode,
  customerDetails,
  createBooking,
  onPaymentSuccess,
  onDetailsLock,
  resetTrigger,
  onBack,
}) => {
  const t = useTranslations('payment.section')

  const renderError = () => {
    if (!error) return null

    const getErrorIcon = () => {
      switch (errorCode) {
        case 'RATE_EXPIRED':
          return <Clock className="h-5 w-5" />
        case 'HID_MISMATCH':
        case 'HOTEL_NOT_FOUND':
          return <AlertCircle className="h-5 w-5" />
        default:
          return <AlertTriangle className="h-5 w-5" />
      }
    }

    const getErrorTitle = () => {
      switch (errorCode) {
        case 'RATE_EXPIRED':
          return t('errors.expired.title')
        case 'HID_MISMATCH':
          return t('errors.mismatch.title')
        case 'HOTEL_NOT_FOUND':
          return t('errors.notFound.title')
        default:
          return t('errors.generic.title')
      }
    }

    return (
      <Alert variant="destructive" className="mb-4">
        <div className="flex items-start gap-3">
          {getErrorIcon()}
          <div className="flex-1">
            <AlertTitle className="mb-1">{getErrorTitle()}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
            {errorCode === 'RATE_EXPIRED' && (
              <Button variant="outline" size="sm" className="mt-3" onClick={onBack}>
                {t('errors.expired.action')}
              </Button>
            )}
            {(errorCode === 'HID_MISMATCH' || errorCode === 'HOTEL_NOT_FOUND') && (
              <Button variant="outline" size="sm" className="mt-3" onClick={onBack}>
                {t('errors.backToHotel')}
              </Button>
            )}
          </div>
        </div>
      </Alert>
    )
  }

  return (
    <Card className="bg-card mt-4 rounded-3xl border border-border/70 shadow-sm sm:rounded-4xl">
      <CardHeader className="pb-4">
        <CardTitle className="text-foreground text-lg font-semibold">{t('title')}</CardTitle>
        <p className="text-muted-foreground text-sm">{t('subtitle')}</p>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        {renderError()}
        {isLoading ? (
          <div className="space-y-4">
            <div className="bg-muted/60 h-12 animate-pulse rounded-xl" />
            <div className="bg-muted/60 h-28 animate-pulse rounded-xl" />
            <div className="bg-muted/60 h-12 animate-pulse rounded-xl" />
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t('preparing')}</span>
            </div>
          </div>
        ) : prebookData ? (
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
        ) : null}
      </CardContent>
    </Card>
  )
}
