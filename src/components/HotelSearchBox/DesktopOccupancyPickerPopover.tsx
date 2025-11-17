import React, { useState, useEffect } from 'react';
import { Box, Typography, IconButton, Button, Popover, Divider } from '@mui/material';
import { Close } from '@mui/icons-material';
import { RoomOccupancy } from '../../types/general';
import { OccupancyPickerContent } from './OccupancyPickerContent';

interface DesktopOccupancyPickerPopoverProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  occupancy: RoomOccupancy[];
  onClose: () => void;
  onApply: (occupancy: RoomOccupancy[]) => void;
  maxRooms?: number;
  maxGuestsPerRoom?: number;
  maxChildAge?: number;
}

export const DesktopOccupancyPickerPopover: React.FC<DesktopOccupancyPickerPopoverProps> = ({
  open,
  anchorEl,
  occupancy,
  onClose,
  onApply,
  maxRooms = 5,
  maxGuestsPerRoom = 10,
  maxChildAge = 17,
}) => {
  // Local state for temporary changes
  const [localOccupancy, setLocalOccupancy] = useState<RoomOccupancy[]>(occupancy);

  // Update local state when occupancy prop changes
  useEffect(() => {
    if (open) {
      setLocalOccupancy(occupancy);
    }
  }, [open, occupancy]);

  const handleApply = () => {
    onApply(localOccupancy);
    onClose();
  };

  const handleCancel = () => {
    setLocalOccupancy(occupancy); // Reset to original
    onClose();
  };

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handleCancel}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{
        paper: {
          sx: {
            mt: 1,
            width: 420,
            maxWidth: '100vw',
            maxHeight: '600px',
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          },
        },
      }}
    >
      <Box sx={{ p: 2.5 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
          <Typography variant="h6" sx={{ fontSize: '1.125rem', fontWeight: 600, color: 'text.primary' }}>
            Select Rooms & Guests
          </Typography>
          <IconButton
            size="small"
            onClick={handleCancel}
            sx={{ color: 'text.disabled', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Box>

        {/* Scrollable Content */}
        <Box sx={{ maxHeight: '450px', overflowY: 'auto', mb: 2 }}>
          <OccupancyPickerContent
            occupancy={localOccupancy}
            onOccupancyChange={setLocalOccupancy}
            maxRooms={maxRooms}
            maxGuestsPerRoom={maxGuestsPerRoom}
            maxChildAge={maxChildAge}
            variant="desktop"
          />
        </Box>

        {/* Footer */}
        <Divider sx={{ mb: 2 }} />
        <Button
          fullWidth
          variant="contained"
          onClick={handleApply}
          sx={{
            py: 1.25,
            fontWeight: 500,
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' },
          }}
        >
          Done
        </Button>
      </Box>
    </Popover>
  );
};
