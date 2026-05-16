'use client'

import React, { useCallback } from 'react'
import { useRouter } from '@/i18n/routing'
import { PrebookResponse, BookingResponse, type HotelIdentifier } from '@/lib/api/bookings'
import { GuestData } from '@/hooks/useBooking'
import { CustomerDetailsForm } from './CustomerDetailsForm'
import { usePrebook, useCustomerDetails } from './hooks'
import { TripOverview, PaymentSection } from './components'

interface PaymentFormProps {
  rateHash: string
  expectedHid: HotelIdentifier
  onBack: () => void
  onSuccess: (bookingReference: string) => void
  prebook: (hash: string, expectedHid?: HotelIdentifier) => Promise<PrebookResponse>
  createBooking: (hash: string, prebookId: string, guestData: GuestData) => Promise<BookingResponse>
}

/**
 * Main payment form component
 * Orchestrates prebooking, customer details, and payment processing
 *
 * Uses parallel API calls:
 * - prebook-info: Fast (~20ms) - shows hotel info immediately
 * - prebook: Slow (20-30s) - shows rate details when ready
 */
export const PaymentForm: React.FC<PaymentFormProps> = ({
  rateHash,
  expectedHid,
  onBack,
  onSuccess,
  prebook,
  createBooking,
}) => {
  const router = useRouter()

  const handleExpired = useCallback(() => {
    router.push('/?expired=true')
  }, [router])

  const handleMismatch = useCallback(() => {
    // Error is already shown in the UI via the error state
    // Could optionally navigate back to hotel page
  }, [])

  // Custom hooks for data fetching and state management
  const {
    hotelInfo,
    prebookData,
    isHotelInfoLoading,
    isPrebookLoading,
    error: prebookError,
    errorCode,
  } = usePrebook({
    rateHash,
    expectedHid,
    prebook,
    onExpired: handleExpired,
    onMismatch: handleMismatch,
  })

  const {
    customerDetails,
    handleInputChange,
    isDetailsLocked,
    lockDetails,
    unlockDetails,
    resetTrigger,
  } = useCustomerDetails()

  return (
    <div className="mx-auto mt-0 mb-10 w-full max-w-7xl px-0 sm:px-6 md:my-10 lg:px-8">
      <div className="flex flex-col items-start gap-4 md:flex-row md:gap-8 lg:gap-12">
        {/* Right Column: Trip Overview (Mobile First, Desktop Sticky) */}
        <div className="order-1 w-full md:sticky md:top-24 md:order-2 md:basis-[40%] lg:basis-[35%]">
          <TripOverview
            hotelInfo={hotelInfo}
            prebookData={prebookData}
            isLoading={isHotelInfoLoading}
          />
        </div>

        {/* Left Column: Main Guest Details & Payment */}
        <div className="order-2 w-full px-5 sm:px-0 md:order-1 md:basis-[50%] md:max-w-lg">
          <CustomerDetailsForm
            customerDetails={customerDetails}
            onInputChange={handleInputChange}
            locked={isDetailsLocked}
            onEdit={unlockDetails}
          />

          <PaymentSection
            rateHash={rateHash}
            prebookData={prebookData}
            isLoading={isPrebookLoading}
            error={prebookError}
            errorCode={errorCode}
            customerDetails={customerDetails}
            createBooking={createBooking}
            onPaymentSuccess={onSuccess}
            onDetailsLock={lockDetails}
            resetTrigger={resetTrigger}
            onBack={onBack}
          />
        </div>
      </div>
    </div>
  )
}
