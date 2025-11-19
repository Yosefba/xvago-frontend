import React from 'react';
import { Paper, Typography, Alert, Box, Skeleton, CircularProgress } from '@mui/material';
import { PrebookResponse } from '../../../types/general';
import { BookingResponse } from '../../../types/booking-api';
import { GuestData } from '../../hooks/useBooking';
import { CustomerDetails } from '../hooks';
import { CheckoutForm } from './CheckoutForm';

interface PaymentSectionProps {
  prebookData: PrebookResponse | null;
  isLoading: boolean;
  error: string | null;
  customerDetails: CustomerDetails;
  checkIn: string;
  checkOut: string;
  createBooking: (prebookId: string, guestData: GuestData) => Promise<BookingResponse>;
  onPaymentSuccess: (bookingReference: string) => void;
  onDetailsLock: () => void;
  isDetailsLocked: boolean;
  resetTrigger: number;
  onBack: () => void;
}

/**
 * Component for displaying the payment section with loading and error states
 */
export const PaymentSection: React.FC<PaymentSectionProps> = ({
  prebookData,
  isLoading,
  error,
  customerDetails,
  checkIn,
  checkOut,
  createBooking,
  onPaymentSuccess,
  onDetailsLock,
  isDetailsLocked,
  resetTrigger,
  onBack,
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        mt: 3,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'white',
      }}
    >
      <Typography
        variant="h6"
        sx={{
          mb: 2.5,
          fontSize: '1.125rem',
          fontWeight: 600,
          color: 'text.primary',
        }}
      >
        Payment
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {isLoading ? (
        <Box>
          <Skeleton variant="rectangular" height={40} sx={{ mb: 2, borderRadius: 1 }} />
          <Skeleton variant="rectangular" height={40} sx={{ mb: 2, borderRadius: 1 }} />
          <Skeleton variant="rectangular" height={40} sx={{ mb: 2, borderRadius: 1 }} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 3 }}>
            <CircularProgress size={16} />
            <Typography variant="body2" color="text.secondary">
              Preparing your booking... This may take up to 20 seconds
            </Typography>
          </Box>
        </Box>
      ) : prebookData ? (
        <CheckoutForm
          customerDetails={customerDetails}
          prebookData={prebookData}
          checkIn={checkIn}
          checkOut={checkOut}
          createBooking={createBooking}
          onPaymentSuccess={onPaymentSuccess}
          onDetailsLock={onDetailsLock}
          isDetailsLocked={isDetailsLocked}
          resetTrigger={resetTrigger}
          onBack={onBack}
        />
      ) : null}
    </Paper>
  );
};
