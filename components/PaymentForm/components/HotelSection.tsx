'use client'

import React from 'react'
import { PrebookInfoResponse } from '@/lib/api/bookings'
import { HotelInfoSummary } from '../HotelInfoSummary'

interface HotelSectionProps {
  hotelInfo: PrebookInfoResponse | null
  isLoading: boolean
}

/**
 * Component for displaying hotel information with loading state
 *
 * Uses fast hotel info from prebook-info endpoint (~20ms)
 */
export const HotelSection: React.FC<HotelSectionProps> = ({ hotelInfo, isLoading }) => {
  if (isLoading) {
    return (
      <div className="border-border/60 bg-card rounded-xl border p-4">
        <div className="bg-muted/70 mb-3 h-4 w-40 animate-pulse rounded" />
        <div className="flex gap-3">
          <div className="bg-muted/70 h-28 w-28 animate-pulse rounded-lg" />
          <div className="flex-1 space-y-2">
            <div className="bg-muted/70 h-5 w-4/5 animate-pulse rounded" />
            <div className="bg-muted/70 h-4 w-3/5 animate-pulse rounded" />
            <div className="bg-muted/70 h-4 w-full animate-pulse rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (!hotelInfo) {
    return null
  }

  return (
    <HotelInfoSummary
      hotel={{
        name: hotelInfo.hotel.name,
        address: hotelInfo.hotel.address,
        starRating: hotelInfo.hotel.starRating,
        image: hotelInfo.hotel.image,
      }}
    />
  )
}
