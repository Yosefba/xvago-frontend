import React, { useState } from 'react';
import { Box, Popper, Paper, Fade, styled, alpha, Button } from '@mui/material';
import { Check } from '@mui/icons-material';
import { DatePickerContent } from './DatePickerContent';

const StyledPopper = styled(Popper)(({ theme }) => ({
  zIndex: 1400,
  width: '400px',
}));

const StyledPaper = styled(Paper)(({ theme }) => ({
  marginTop: theme.spacing(0.5),
  maxHeight: '600px',
  overflow: 'auto',
  boxShadow: '0 12px 48px rgba(0, 0, 0, 0.15)',
  borderRadius: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  padding: theme.spacing(2),
  '&::-webkit-scrollbar': {
    width: '8px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: 'transparent',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: alpha(theme.palette.text.primary, 0.2),
    borderRadius: '4px',
    '&:hover': {
      backgroundColor: alpha(theme.palette.text.primary, 0.3),
    },
  },
}));

interface DesktopDatePickerPopoverProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  checkIn: Date | null;
  checkOut: Date | null;
  onClose: () => void;
  onApply: (checkIn: Date | null, checkOut: Date | null) => void;
}

export const DesktopDatePickerPopover: React.FC<DesktopDatePickerPopoverProps> = ({
  open,
  anchorEl,
  checkIn,
  checkOut,
  onClose,
  onApply,
}) => {
  const [tempCheckIn, setTempCheckIn] = useState<Date | null>(checkIn);
  const [tempCheckOut, setTempCheckOut] = useState<Date | null>(checkOut);

  const handleDatesChange = (newCheckIn: Date | null, newCheckOut: Date | null) => {
    setTempCheckIn(newCheckIn);
    setTempCheckOut(newCheckOut);
  };

  const handleApply = () => {
    if (tempCheckIn && tempCheckOut) {
      onApply(tempCheckIn, tempCheckOut);
      onClose();
    }
  };

  const calculateNights = (): number | null => {
    if (!tempCheckIn || !tempCheckOut) return null;
    const diffTime = Math.abs(tempCheckOut.getTime() - tempCheckIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const bothDatesSelected = tempCheckIn && tempCheckOut;

  return (
    <StyledPopper open={open} anchorEl={anchorEl} placement="bottom-start" transition>
      {({ TransitionProps }) => (
        <Fade {...TransitionProps} timeout={200}>
          <StyledPaper>
            <DatePickerContent
              checkIn={checkIn}
              checkOut={checkOut}
              onDatesChange={handleDatesChange}
              showTabs={true}
              enableTouchGestures={false}
              compact={false}
            />

            {/* Footer with Apply button */}
            <Box
              sx={{
                pt: 2,
                mt: 2,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Button
                fullWidth
                variant="contained"
                size="large"
                disabled={!bothDatesSelected}
                onClick={handleApply}
                startIcon={<Check />}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '1rem',
                  boxShadow: 'none',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                  },
                  '&.Mui-disabled': {
                    backgroundColor: 'rgba(0, 0, 0, 0.12)',
                    color: 'rgba(0, 0, 0, 0.26)',
                  },
                }}
              >
                {bothDatesSelected
                  ? `Confirm ${calculateNights()} ${calculateNights() === 1 ? 'Night' : 'Nights'}`
                  : 'Select Check-out Date'}
              </Button>
            </Box>
          </StyledPaper>
        </Fade>
      )}
    </StyledPopper>
  );
};
