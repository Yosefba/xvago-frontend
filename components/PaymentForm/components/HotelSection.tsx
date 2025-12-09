'use client';

import React from 'react';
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
      <div className="rounded-xl border border-border/60 bg-card p-4">
        <div className="mb-3 h-4 w-40 animate-pulse rounded bg-muted/70" />
        <div className="flex gap-3">
          <div className="h-28 w-28 animate-pulse rounded-lg bg-muted/70" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-4/5 animate-pulse rounded bg-muted/70" />
            <div className="h-4 w-3/5 animate-pulse rounded bg-muted/70" />
            <div className="h-4 w-full animate-pulse rounded bg-muted/70" />
          </div>
        </div>
      </div>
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
