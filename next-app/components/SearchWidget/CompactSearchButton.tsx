'use client';

import React from 'react';
import { Box, Paper, Typography, useTheme } from '@mui/material';
import { format } from 'date-fns';
import { useSearch } from '../../contexts/SearchContext';

interface CompactSearchButtonProps {
  onClick: () => void;
}

export const CompactSearchButton: React.FC<CompactSearchButtonProps> = ({ onClick }) => {
  const theme = useTheme();
  const { selectedDestination, dateRange, occupancy } = useSearch();

  // Format date range for display
  const getDateRangeText = () => {
    if (!dateRange.checkIn || !dateRange.checkOut) {
      return 'Add dates';
    }
    return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d, yyyy')}`;
  };

  // Format occupancy for display
  const getOccupancyText = () => {
    const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0);
    const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0);
    const totalGuests = totalAdults + totalChildren;

    const guestText = totalGuests === 1 ? 'guest' : 'guests';
    return `${totalGuests} ${guestText}`;
  };

  const hasCompleteSearch = selectedDestination && dateRange.checkIn && dateRange.checkOut;

  return (
    <Paper
      onClick={onClick}
      elevation={3}
      sx={{
        mx: 1,
        paddingY: 1,
        borderRadius: 8,
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        border: '1px solid',
        borderColor: 'divider',
        '&:active': {
          transform: 'scale(0.98)',
        },
        '&:hover': {
          boxShadow: 4,
        },
      }}
    >
      {/* Main destination line */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            sx={{
              fontSize: '0.825rem',
              fontWeight: 600,
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1.2,
            }}
          >
            {selectedDestination ? selectedDestination.name : 'Where to?'}
          </Typography>
        </Box>
      </Box>

      {/* Date and Guests info */}
      <Box
        sx={{
          display: 'flex',
          gap: 0.75,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Dates */}
        <Typography
          variant="caption"
          sx={{
            color: dateRange.checkIn ? 'text.secondary' : 'text.disabled',
          }}
        >
          {getDateRangeText()}
        </Typography>
        {/* Separator */}
        <Typography
          variant="caption"
          sx={{
            color: 'text.disabled',
          }}
        >
          •
        </Typography>
        {/* Guests */}
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
          }}
        >
          {getOccupancyText()}
        </Typography>
      </Box>
    </Paper>
  );
};
