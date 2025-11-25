import React from 'react';
import { Box } from '@mui/material';
import { PrebookResponse, RoomOccupancyConfig } from '../../types/general';
import { BookingResponse } from '../../types/booking-api';
import { GuestData } from '../hooks/useBooking';
import { CustomerDetailsForm } from './CustomerDetailsForm';
import { useHotelData, usePrebook, useCustomerDetails } from './hooks';
import {
  HotelSection,
  BookingSummarySection,
  PaymentSection,
} from './components';

interface PaymentFormProps {
  rateHash: string;
  hotelId: string;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
  onBack: () => void;
  onSuccess: (bookingReference: string) => void;
  prebook: (input: { hash: string; roomOccupancy: RoomOccupancyConfig }) => Promise<PrebookResponse>;
  createBooking: (prebookId: string, guestData: GuestData) => Promise<BookingResponse>;
}

/**
 * Main payment form component
 * Orchestrates hotel data fetching, prebooking, customer details, and payment processing
 */
export const PaymentForm: React.FC<PaymentFormProps> = ({
  rateHash,
  hotelId,
  checkIn,
  checkOut,
  guests,
  onBack,
  onSuccess,
  prebook,
  createBooking,
}) => {
  // Custom hooks for data fetching and state management
  const { hotelData, isLoading: hotelLoading, error: hotelError } = useHotelData({
    hotelId,
    checkIn,
    checkOut,
    guests,
  });

  const { prebookData, isLoading: prebookLoading, error: prebookError } = usePrebook({
    rateHash,
    guests,
    prebook,
  });

  const {
    customerDetails,
    handleInputChange,
    handleNationalityChange,
    isDetailsLocked,
    lockDetails,
    unlockDetails,
    resetTrigger,
  } = useCustomerDetails();

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: 'auto',
        my: { xs: 8, md: 10 },
        px: { xs: 2, md: 3 },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: { xs: 2, md: 3 },
          alignItems: 'flex-start',
        }}
      >
        {/* Right Column: Hotel Information & Booking Summary (Mobile First) */}
        <Box sx={{ flex: { md: '1 1 42%' }, width: '100%', order: { xs: 1, md: 2 } }}>
          <HotelSection
            hotelData={hotelData}
            isLoading={hotelLoading}
            error={hotelError}
          />

          <BookingSummarySection
            prebookData={prebookData}
            isLoading={prebookLoading}
          />
        </Box>

        {/* Left Column: Customer Details & Payment (Mobile Second) */}
        <Box sx={{ flex: { md: '1 1 58%' }, width: '100%', order: { xs: 2, md: 1 } }}>
          <CustomerDetailsForm
            customerDetails={customerDetails}
            onInputChange={handleInputChange}
            onNationalityChange={handleNationalityChange}
            locked={isDetailsLocked}
            onEdit={unlockDetails}
          />

          <PaymentSection
            prebookData={prebookData}
            isLoading={prebookLoading}
            error={prebookError}
            customerDetails={customerDetails}
            checkIn={checkIn}
            checkOut={checkOut}
            createBooking={createBooking}
            onPaymentSuccess={onSuccess}
            onDetailsLock={lockDetails}
            isDetailsLocked={isDetailsLocked}
            resetTrigger={resetTrigger}
            onBack={onBack}
          />
        </Box>
      </Box>
    </Box>
  );
};
