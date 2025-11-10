// src/components/Bookings/CancellationButton.tsx
import { useState } from 'react';
import { Button, Box, Typography } from '@mui/material';
import { CancelOutlined } from '@mui/icons-material';
import { motion } from 'framer-motion';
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

  const getButtonStyles = () => {
    if (isFree && daysLeft && daysLeft <= 3) {
      return {
        bgcolor: '#fef3c7',
        color: '#92400e',
        borderColor: '#fbbf24',
        hoverBgcolor: '#fde68a',
      };
    }
    if (isFree) {
      return {
        bgcolor: '#d1fae5',
        color: '#065f46',
        borderColor: '#10b981',
        hoverBgcolor: '#a7f3d0',
      };
    }
    return {
      bgcolor: '#fee2e2',
      color: '#991b1b',
      borderColor: '#f87171',
      hoverBgcolor: '#fecaca',
    };
  };

  const buttonLabel = isFree ? 'Cancel for Free' : `Cancel (${cost} ${booking.currency})`;

  const styles = getButtonStyles();

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<CancelOutlined />}
        onClick={() => setShowModal(true)}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.875rem',
          px: 2,
          bgcolor: styles.bgcolor,
          color: styles.color,
          borderColor: styles.borderColor,
          '&:hover': {
            bgcolor: styles.hoverBgcolor,
            borderColor: styles.borderColor,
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
                ml: 0.75,
                opacity: 0.8,
                fontSize: '0.6875rem',
                fontWeight: 500,
              }}
            >
              ({daysLeft} day{daysLeft === 1 ? '' : 's'} left)
            </Typography>
          )}
        </Box>
      </Button>

      {showModal && <CancellationModal booking={booking} onClose={() => setShowModal(false)} onSuccess={onSuccess} />}
    </>
  );
}
