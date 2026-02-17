'use client'

import React from 'react'
import { Elements } from '@stripe/react-stripe-js'
import { PrebookResponse, BookingResponse } from '@/lib/api/bookings'
import { GuestData } from '@/hooks/useBooking'
import { CustomerDetails, useBookingCreation } from '../hooks'
import { getStripe } from '@/lib/stripe'
import { StripePaymentForm } from './StripePaymentForm'
import { CreateBookingButton } from './CreateBookingButton'
import { useTheme } from 'next-themes'

interface CheckoutFormProps {
  rateHash: string
  customerDetails: CustomerDetails
  prebookData: PrebookResponse | null
  createBooking: (hash: string, prebookId: string, guestData: GuestData) => Promise<BookingResponse>
  onPaymentSuccess: (bookingReference: string) => void
  onDetailsLock: () => void
  resetTrigger: number
  onBack: () => void
}

/**
 * Main checkout form that orchestrates booking creation and payment
 */
export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  rateHash,
  customerDetails,
  prebookData,
  createBooking,
  onPaymentSuccess,
  onDetailsLock,
  resetTrigger,
  onBack,
}) => {
  const { clientSecret, bookingReference, isCreating, error, handleCreateBooking } =
    useBookingCreation({
      rateHash,
      prebookId: prebookData?.prebookId || null,
      customerDetails,
      createBooking,
      resetTrigger,
    })

  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  // Lock details when booking is created successfully (when we have both clientSecret and bookingReference)
  // IMPORTANT: This must be before any early returns to follow React's rules of hooks
  React.useEffect(() => {
    if (clientSecret && bookingReference) {
      onDetailsLock()
    }
  }, [clientSecret, bookingReference, onDetailsLock])

  // Show Stripe payment form if we have a client secret
  if (clientSecret && bookingReference) {
    return (
      <Elements
        stripe={getStripe()}
        options={{
          clientSecret,
          appearance: {
            theme: isDark ? 'night' : 'stripe',
            variables: {
              colorPrimary: '#2563eb',
              colorBackground: isDark ? '#1a1f2e' : '#ffffff',
              colorText: isDark ? '#f3f4f6' : '#1f2937',
              colorDanger: '#dc2626',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              borderRadius: '8px',
            },
          },
        }}
      >
        <StripePaymentForm
          customerDetails={customerDetails}
          prebookData={prebookData}
          bookingReference={bookingReference}
          onPaymentSuccess={onPaymentSuccess}
          showExpressCheckout={true}
        />
      </Elements>
    )
  }

  // Show button to create booking and initialize payment
  const normalizedDetails = {
    firstName: customerDetails.firstName.trim(),
    lastName: customerDetails.lastName.trim(),
    email: customerDetails.email.trim(),
    phone: customerDetails.phone.trim(),
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/

  const isFormValid =
    !!normalizedDetails.firstName &&
    !!normalizedDetails.lastName &&
    emailRegex.test(normalizedDetails.email) &&
    phoneRegex.test(normalizedDetails.phone)

  const validationMessage = !normalizedDetails.firstName
    ? 'firstName'
    : !normalizedDetails.lastName
      ? 'lastName'
      : !normalizedDetails.email
        ? 'email'
        : !emailRegex.test(normalizedDetails.email)
          ? 'emailFormat'
          : !normalizedDetails.phone
            ? 'phone'
            : !phoneRegex.test(normalizedDetails.phone)
              ? 'phoneFormat'
              : null

  return (
    <CreateBookingButton
      isCreating={isCreating}
      error={error}
      isFormValid={isFormValid}
      validationMessage={validationMessage}
      amount={prebookData?.rate.amount}
      currency={prebookData?.rate.currency}
      onCreateBooking={handleCreateBooking}
      onBack={onBack}
    />
  )
}
