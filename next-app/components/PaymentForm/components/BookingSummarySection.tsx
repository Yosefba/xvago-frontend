'use client';

import React from 'react';
import { Paper, Skeleton } from '@mui/material';
import { PrebookResponse } from '@/lib/api/bookings';
import { BookingSummary } from '../BookingSummary';

interface BookingSummarySectionProps {
  prebookData: PrebookResponse | null;
  isLoading: boolean;
}

/**
 * Component for displaying booking summary with loading state
 */
export const BookingSummarySection: React.FC<BookingSummarySectionProps> = ({ prebookData, isLoading }) => {
  if (isLoading) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mt: 3,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'var(--muted)',
        }}
      >
        <Skeleton variant="text" width="40%" height={20} sx={{ mb: 2 }} />
        <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="60%" height={24} />
      </Paper>
    );
  }

  if (!prebookData) {
    return null;
  }

  return <BookingSummary prebookData={prebookData} />;
};
