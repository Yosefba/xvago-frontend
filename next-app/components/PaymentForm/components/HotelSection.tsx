'use client';

import React from 'react';
import { Paper, Skeleton, Alert, Box } from '@mui/material';
import { HotelPageDto } from '@/lib/api/hotels';
import { HotelInfoSummary } from '../HotelInfoSummary';

interface HotelSectionProps {
  hotelData: HotelPageDto | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Component for displaying hotel information with loading and error states
 */
export const HotelSection: React.FC<HotelSectionProps> = ({ hotelData, isLoading, error }) => {
  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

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

  if (!hotelData) {
    return null;
  }

  return (
    <HotelInfoSummary
      hotel={{
        name: hotelData.name || '',
        address: hotelData.address,
        starRating: hotelData.starRating,
        image: hotelData.images[0] || null,
      }}
    />
  );
};
