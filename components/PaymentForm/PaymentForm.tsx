'use client'

import React from 'react'
import { PrebookResponse, BookingResponse } from '@/lib/api/bookings'
import { GuestData } from '@/hooks/useBooking'
import { CustomerDetailsForm } from './CustomerDetailsForm'
import { usePrebook, useCustomerDetails } from './hooks'
import { HotelSection, BookingSummarySection, PaymentSection } from './components'

interface PaymentFormProps {
  rateHash: string
  onBack: () => void
  onSuccess: (bookingReference: string) => void
  prebook: (hash: string) => Promise<PrebookResponse>
  createBooking: (hash: string, prebookId: string, guestData: GuestData) => Promise<BookingResponse>
}

/**
 * Main payment form component
 * Orchestrates prebooking, customer details, and payment processing
 */
export const PaymentForm: React.FC<PaymentFormProps> = ({
  rateHash,
  onBack,
  onSuccess,
  prebook,
  createBooking,
}) => {
  // Custom hooks for data fetching and state management
  const {
    prebookData,
    isLoading: prebookLoading,
    error: prebookError,
  } = usePrebook({
    rateHash,
    prebook,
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
          <HotelSection prebookData={prebookData} isLoading={prebookLoading} />

          <BookingSummarySection prebookData={prebookData} isLoading={prebookLoading} />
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
            isLoading={prebookLoading}
            error={prebookError}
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
