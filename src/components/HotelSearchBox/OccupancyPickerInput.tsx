import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { ExpandMore, PeopleOutline } from '@mui/icons-material';
import { RoomOccupancy } from '../../types/general';

interface OccupancyPickerInputProps {
  occupancy: RoomOccupancy[];
  placeholder?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
  onFocus?: () => void;
  onClick?: () => void;
  readOnly?: boolean;
}

export const OccupancyPickerInput: React.FC<OccupancyPickerInputProps> = ({
  occupancy,
  placeholder = 'Select guests',
  inputRef,
  onFocus,
  onClick,
  readOnly = false,
}) => {
  const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0);
  const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0);
  const totalGuests = totalAdults + totalChildren;

  const getSummaryText = () => {
    const parts: string[] = [];
    parts.push(`${totalGuests} ${totalGuests === 1 ? 'guest' : 'guests'}`);
    parts.push(`${occupancy.length} ${occupancy.length === 1 ? 'room' : 'rooms'}`);
    return parts.join(' • ');
  };

  return (
    <Paper
      elevation={0}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
        backgroundColor: 'background.paper',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        width: '100%',
        height: '100%',
        px: 2,
        borderRadius: 0,
        minHeight: 64,
        boxShadow: 0,
        '&:hover': {
          borderColor: 'rgba(0, 0, 0, 0.2)',
          backgroundColor: '#f5f6f7',
        },
        '&:focus-within': {
          borderColor: 'primary.main',
          backgroundColor: 'white',
        },
      }}
      onClick={onClick}
    >
      {/* Hidden input for accessibility */}
      <input
        ref={inputRef}
        type="text"
        readOnly={readOnly}
        onFocus={onFocus}
        style={{
          position: 'absolute',
          opacity: 0,
          pointerEvents: 'none',
          width: 0,
          height: 0,
        }}
        aria-label="Occupancy picker"
      />

      <PeopleOutline
        sx={{
          fontSize: '1.75rem',
          mr: 1.2,
          color: 'text.secondary',
        }}
      />

      <Box sx={{ flex: 1 }}>
        <Typography
          variant="body1"
          sx={{
            mt: 0.25,
            fontSize: '0.9375rem',
            fontWeight: 500,
            color: 'text.primary',
            lineHeight: 1.4,
          }}
        >
          {getSummaryText()}
        </Typography>
      </Box>

      <ExpandMore
        sx={{
          color: 'text.disabled',
          fontSize: '1.5rem',
          ml: 2,
        }}
      />
    </Paper>
  );
};
