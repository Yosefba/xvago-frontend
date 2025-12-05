'use client';

import React from 'react';
import { Paper, Skeleton, Box } from '@mui/material';
import { PrebookResponse } from '@/lib/api/bookings';
import { HotelInfoSummary } from '../HotelInfoSummary';

interface HotelSectionProps {
  prebookData: PrebookResponse | null;
  isLoading: boolean;
}

/**
 * Component for displaying hotel information with loading and error states
 */
export const HotelSection: React.FC<HotelSectionProps> = ({ prebookData, isLoading }) => {
  if (isLoading) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'white',
        }}
      >
        <Skeleton variant="text" width="40%" height={20} sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Skeleton variant="rectangular" width={120} height={120} sx={{ borderRadius: 2 }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="80%" height={24} sx={{ mb: 1 }} />
            <Skeleton variant="text" width="60%" height={20} sx={{ mb: 1 }} />
            <Skeleton variant="text" width="90%" height={20} />
          </Box>
        </Box>
      </Paper>
    );
  }

  if (!prebookData) {
    return null;
  }

  return (
    <HotelInfoSummary
      hotel={{
        name: prebookData.hotel.name,
        address: prebookData.hotel.address,
        starRating: prebookData.hotel.starRating,
        image: prebookData.hotel.image,
      }}
    />
  );
};
