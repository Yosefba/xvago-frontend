'use client'

import React, { useCallback } from 'react'
import { useRouter } from '@/i18n/routing'
import { PrebookResponse, BookingResponse } from '@/lib/api/bookings'
import { GuestData } from '@/hooks/useBooking'
import { CustomerDetailsForm } from './CustomerDetailsForm'
import { usePrebook, useCustomerDetails } from './hooks'
import { HotelSection, BookingSummarySection, PaymentSection } from './components'

interface PaymentFormProps {
  rateHash: string
  expectedHid: number
  onBack: () => void
  onSuccess: (bookingReference: string) => void
  prebook: (hash: string, expectedHid?: number) => Promise<PrebookResponse>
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

  const handleMismatch = useCallback((message: string) => {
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
    handleNationalityChange,
    isDetailsLocked,
    lockDetails,
    unlockDetails,
    resetTrigger,
  } = useCustomerDetails()

  return (
    <div className="mx-auto my-10 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start gap-4 md:flex-row md:gap-6">
        {/* Right Column: Hotel Information & Booking Summary (Mobile First) */}
        <div className="order-1 w-full md:order-2 md:basis-[42%]">
          <HotelSection hotelInfo={hotelInfo} isLoading={isHotelInfoLoading} />

          <BookingSummarySection prebookData={prebookData} isLoading={isPrebookLoading} />
        </div>

        {/* Left Column: Customer Details & Payment (Mobile Second) */}
        <div className="order-2 w-full md:order-1 md:basis-[58%]">
          <CustomerDetailsForm
            customerDetails={customerDetails}
            onInputChange={handleInputChange}
            onNationalityChange={handleNationalityChange}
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
            isDetailsLocked={isDetailsLocked}
            resetTrigger={resetTrigger}
            onBack={onBack}
          />
        </div>
      </div>
    </div>
  )
}
