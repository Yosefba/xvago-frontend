'use client';

import React from 'react';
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
      <div className="mt-3 rounded-xl border border-border/60 bg-muted/40 p-4">
        <div className="mb-2 h-4 w-40 animate-pulse rounded bg-muted/60" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-muted/60" />
          <div className="h-4 w-full animate-pulse rounded bg-muted/60" />
          <div className="h-5 w-3/5 animate-pulse rounded bg-muted/60" />
        </div>
      </div>
    );
  }

  if (!prebookData) {
    return null;
  }

  return <BookingSummary prebookData={prebookData} />;
};
