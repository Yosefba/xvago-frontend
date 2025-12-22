'use client'

import React from 'react'
import { PrebookResponse } from '@/lib/api/bookings'
import { BookingSummary } from '../BookingSummary'

interface BookingSummarySectionProps {
  prebookData: PrebookResponse | null
  isLoading: boolean
}

/**
 * Component for displaying booking summary with loading state
 */
export const BookingSummarySection: React.FC<BookingSummarySectionProps> = ({
  prebookData,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="border-border/60 bg-muted/40 mt-3 rounded-xl border p-4">
        <div className="bg-muted/60 mb-2 h-4 w-40 animate-pulse rounded" />
        <div className="space-y-2">
          <div className="bg-muted/60 h-4 w-full animate-pulse rounded" />
          <div className="bg-muted/60 h-4 w-full animate-pulse rounded" />
          <div className="bg-muted/60 h-5 w-3/5 animate-pulse rounded" />
        </div>
      </div>
    )
  }

  if (!prebookData) {
    return null
  }

  return <BookingSummary prebookData={prebookData} />
}
