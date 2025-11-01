// src/components/Bookings/CancellationButton.tsx
import React, { useState } from 'react';
import { Button, Box, Typography } from '@mui/material';
import { CancelOutlined } from '@mui/icons-material';
import { Booking } from '../../api/bookings';
import { CancellationModal } from './CancellationModal';

interface CancellationButtonProps {
  booking: Booking;
  onSuccess: () => void;
}

export function CancellationButton({ booking, onSuccess }: CancellationButtonProps) {
  const [showModal, setShowModal] = useState(false);

  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;
  const daysLeft = booking.cancellation.daysUntilDeadline;

  const getButtonColor = (): 'success' | 'warning' | 'error' => {
    if (isFree && daysLeft && daysLeft <= 3) return 'warning';
    if (isFree) return 'success';
    return 'error';
  };

  const buttonLabel = isFree
    ? 'Cancel for Free'
    : `Cancel (${cost} ${booking.currency})`;

  return (
    <>
      <Button
        variant="contained"
        color={getButtonColor()}
        size="small"
        startIcon={<CancelOutlined />}
        onClick={() => setShowModal(true)}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 2,
          '&:hover': {
            boxShadow: 4,
          },
        }}
      >
        <Box>
          {buttonLabel}
          {isFree && daysLeft && daysLeft <= 7 && (
            <Typography
              component="span"
              variant="caption"
              sx={{
                ml: 0.5,
                opacity: 0.9,
                fontSize: '0.7rem',
              }}
            >
              ({daysLeft} day{daysLeft === 1 ? '' : 's'} left)
            </Typography>
          )}
        </Box>
      </Button>

      {showModal && (
        <CancellationModal
          booking={booking}
          onClose={() => setShowModal(false)}
          onSuccess={onSuccess}
        />
      )}
    </>
  );
}
