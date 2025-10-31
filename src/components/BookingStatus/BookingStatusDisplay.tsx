import React from 'react';
import { Box, CircularProgress, Typography, Alert } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { BookingStatus } from '../../types/booking-api';

interface BookingStatusDisplayProps {
  status: BookingStatus;
  errorMessage?: string;
}

export const BookingStatusDisplay: React.FC<BookingStatusDisplayProps> = ({ status, errorMessage }) => {
  switch (status) {
    case 'pending_payment':
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress size={60} sx={{ mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>
            Waiting for payment...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please complete the payment to confirm your booking
          </Typography>
        </Box>
      );

    case 'payment_received':
    case 'submitted':
    case 'processing':
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress size={60} sx={{ mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>
            Confirming your booking...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please wait while we process your reservation. This may take a few moments.
          </Typography>
        </Box>
      );

    case 'confirmed':
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
            Booking Confirmed!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Your booking has been successfully confirmed. You will receive a confirmation email shortly.
          </Typography>
        </Box>
      );

    case 'failed':
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <ErrorIcon sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
          <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
            Booking Failed
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            We encountered an issue while processing your booking.
          </Typography>
          {errorMessage && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {errorMessage}
            </Alert>
          )}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Please contact support for assistance.
          </Typography>
        </Box>
      );

    case 'payment_failed':
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <ErrorIcon sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
          <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
            Payment Failed
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Your payment could not be processed. Please try again.
          </Typography>
        </Box>
      );

    default:
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress size={60} sx={{ mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>
            Processing...
          </Typography>
        </Box>
      );
  }
};
