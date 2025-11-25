// src/components/Bookings/CancellationButton.tsx
import { useState } from 'react';
import { Button, Box, Typography, alpha, useTheme } from '@mui/material';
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
  const theme = useTheme();

  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;
  const daysLeft = booking.cancellation.daysUntilDeadline;

  const getButtonColor = () => {
    if (isFree && daysLeft && daysLeft <= 3) {
      return 'warning';
    }
    if (isFree) {
      return 'success';
    }
    return 'error';
  };

  const buttonLabel = isFree ? 'Cancel for Free' : `Cancel (${cost} ${booking.currency})`;
  const buttonColor = getButtonColor();

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        color={buttonColor}
        startIcon={<CancelOutlined sx={{ color: theme.palette[buttonColor].dark }} />}
        onClick={() => setShowModal(true)}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.875rem',
          px: 2,
          color: theme.palette[buttonColor].dark,
          '&:hover': {
            bgcolor: alpha(theme.palette[buttonColor].main, 0.15),
            borderColor: theme.palette[buttonColor].main,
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
                opacity: 0.7,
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
