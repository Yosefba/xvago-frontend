'use client';

import React, { useState, useEffect } from 'react';
import { Box, Typography, IconButton, Button } from '@mui/material';
import { Close, Check } from '@mui/icons-material';
import { Drawer } from 'vaul';
import { useSearch } from '../../contexts/SearchContext';
import { DatePickerContent } from './DatePickerContent';

interface MobileDatePickerDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const MobileDatePickerDrawer: React.FC<MobileDatePickerDrawerProps> = ({ open, onOpenChange }) => {
  const { dateRange, setDateRange } = useSearch();
  const [viewportHeight, setViewportHeight] = useState<number>(window.visualViewport?.height || window.innerHeight);
  const [tempCheckIn, setTempCheckIn] = useState<Date | null>(dateRange.checkIn);
  const [tempCheckOut, setTempCheckOut] = useState<Date | null>(dateRange.checkOut);

  // Handle viewport height changes (especially for mobile keyboard)
  useEffect(() => {
    const updateHeight = () => {
      const height = window.visualViewport?.height || window.innerHeight;
      setViewportHeight(height);
    };

    window.visualViewport?.addEventListener('resize', updateHeight);
    window.addEventListener('resize', updateHeight);

    return () => {
      window.visualViewport?.removeEventListener('resize', updateHeight);
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  // Reset temp dates when drawer opens
  useEffect(() => {
    if (open) {
      setTempCheckIn(dateRange.checkIn);
      setTempCheckOut(dateRange.checkOut);
    }
  }, [open, dateRange.checkIn, dateRange.checkOut]);

  const handleDatesChange = (checkIn: Date | null, checkOut: Date | null) => {
    setTempCheckIn(checkIn);
    setTempCheckOut(checkOut);
  };

  const calculateNights = (): number | null => {
    if (!tempCheckIn || !tempCheckOut) return null;
    const diffTime = Math.abs(tempCheckOut.getTime() - tempCheckIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleDone = () => {
    if (tempCheckIn && tempCheckOut) {
      setDateRange({ checkIn: tempCheckIn, checkOut: tempCheckOut });
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    setTempCheckIn(dateRange.checkIn);
    setTempCheckOut(dateRange.checkOut);
    onOpenChange(false);
  };

  const bothDatesSelected = tempCheckIn && tempCheckOut;

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        {/* Overlay */}
        <Drawer.Overlay
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(2px)',
            zIndex: 1400,
          }}
        />

        {/* Drawer Content */}
        <Drawer.Content
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            minHeight: 0.85 * viewportHeight,
            maxHeight: viewportHeight,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'var(--background)',
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px',
            zIndex: 1500,
            outline: 'none',
          }}
        >
          {/* Drag Handle */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              pt: 1.5,
              pb: 1,
              cursor: 'grab',
              '&:active': {
                cursor: 'grabbing',
              },
            }}
          >
            <Box
              sx={{
                width: '40px',
                height: '4px',
                backgroundColor: 'divider',
                borderRadius: '2px',
              }}
            />
          </Box>

          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              pb: 2,
            }}
          >
            <Drawer.Title asChild>
              <Typography
                variant="h6"
                sx={{
                  fontSize: '1.25rem',
                  fontWeight: 600,
                }}
              >
                Select Dates
              </Typography>
            </Drawer.Title>
            <IconButton
              size="small"
              onClick={handleCancel}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'text.primary',
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <Close />
            </IconButton>
          </Box>

          {/* Calendar Content */}
          <Box sx={{ flex: 1, overflow: 'auto', pb: 2 }}>
            <DatePickerContent
              checkIn={dateRange.checkIn}
              checkOut={dateRange.checkOut}
              onDatesChange={handleDatesChange}
              showTabs={true}
              enableTouchGestures={true}
              compact={false}
            />
          </Box>

          {/* Footer with Done button */}
          <Box
            sx={{
              px: 2,
              pb: 2,
              pt: 1,
              borderTop: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <Button
              fullWidth
              variant="contained"
              size="large"
              disabled={!bothDatesSelected}
              onClick={handleDone}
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
              {bothDatesSelected ? `Confirm ${calculateNights()} ${calculateNights() === 1 ? 'Night' : 'Nights'}` : 'Select Check-out Date'}
            </Button>
          </Box>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
