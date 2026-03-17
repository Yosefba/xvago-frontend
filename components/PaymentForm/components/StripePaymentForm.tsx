'use client'

import React, { useState } from 'react'
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { PrebookResponse } from '@/lib/api/bookings'
import { CustomerDetails } from '../hooks'
import { ExpressCheckout } from './ExpressCheckout'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { formatCurrency } from '@/lib/currency/display'

interface StripePaymentFormProps {
  customerDetails: CustomerDetails
  prebookData: PrebookResponse | null
  bookingReference: string
  onPaymentSuccess: (bookingReference: string) => void
  showExpressCheckout?: boolean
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
  const stripe = useStripe()
  const elements = useElements()
  const t = useTranslations('payment.stripeForm')
  const locale = useLocale()
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)

  const parsedAmount =
    typeof prebookData?.rate.amount === 'string'
      ? Number.parseFloat(prebookData.rate.amount)
      : prebookData?.rate.amount
  const hasValidAmount = typeof parsedAmount === 'number' && Number.isFinite(parsedAmount)
  const formattedTotal =
    hasValidAmount && prebookData?.rate.currency
      ? formatCurrency(parsedAmount, prebookData.rate.currency, locale)
      : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setIsProcessing(true)
    setPaymentError(null)

    try {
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
      })

      if (error) {
        setPaymentError(error.message || t('errors.generic'))
        setIsProcessing(false)
        return
      }

      const status = paymentIntent?.status
      if (status === 'succeeded' || status === 'requires_capture') {
        onPaymentSuccess(bookingReference)
      } else if (status === 'processing') {
        setPaymentError(t('errors.processing'))
      } else if (status === 'requires_action') {
        setPaymentError(t('errors.requiresAction'))
      } else {
        setPaymentError(t('errors.confirmFailed'))
      }
      setIsProcessing(false)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('errors.unexpected')
      setPaymentError(errorMessage)
      setIsProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {showExpressCheckout && (
        <ExpressCheckout
          customerDetails={customerDetails}
          bookingReference={bookingReference}
          onPaymentSuccess={onPaymentSuccess}
        />
      )}

      <div>
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      {paymentError && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{paymentError}</AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full tracking-tight tabular-nums"
        disabled={!stripe || isProcessing}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t('processing')}
          </>
        ) : (
          formattedTotal ? t('pay', { total: formattedTotal }) : t('payFallback')
        )}
      </Button>
    </form>
  )
}
