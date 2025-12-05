'use client';

import React from 'react';
import { Box, Button, CircularProgress, Alert } from '@mui/material';

interface CreateBookingButtonProps {
  isCreating: boolean;
  error: string | null;
  isFormValid: boolean;
  onCreateBooking: () => void;
  onBack: () => void;
}

/**
 * Component for creating a booking and initializing payment
 */
export const CreateBookingButton: React.FC<CreateBookingButtonProps> = ({
  isCreating,
  error,
  isFormValid,
  onCreateBooking,
  onBack,
}) => {
  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {error ? (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            onClick={onBack}
            variant="outlined"
            fullWidth
            size="large"
            sx={{
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 2,
            }}
          >
            Go Back
          </Button>
          <Button
            onClick={onCreateBooking}
            variant="contained"
            fullWidth
            size="large"
            sx={{
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 2,
              backgroundColor: '#2563eb',
              '&:hover': {
                backgroundColor: '#1d4ed8',
              },
            }}
          >
            Try Again
          </Button>
        </Box>
      ) : (
        <Button
          onClick={onCreateBooking}
          variant="contained"
          fullWidth
          size="large"
          disabled={isCreating || !isFormValid}
          sx={{
            py: 1.5,
            fontSize: '1rem',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: 2,
            backgroundColor: '#2563eb',
            '&:hover': {
              backgroundColor: '#1d4ed8',
            },
          }}
        >
          {isCreating ? (
            <>
              <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
              Creating Booking...
            </>
          ) : (
            'Continue to Payment'
          )}
        </Button>
      )}
    </>
  );
};
