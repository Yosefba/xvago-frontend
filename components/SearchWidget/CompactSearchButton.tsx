'use client'

import React from 'react'
import { format } from 'date-fns'
import { useSearch } from '../../contexts/SearchContext'

interface CompactSearchButtonProps {
  onClick: () => void
}

export const CompactSearchButton: React.FC<CompactSearchButtonProps> = ({ onClick }) => {
  const { selectedDestination, dateRange, occupancy } = useSearch()

  // Format date range for display
  const getDateRangeText = () => {
    if (!dateRange.checkIn || !dateRange.checkOut) {
      return 'Add dates'
    }
    return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d, yyyy')}`
  }

  // Format occupancy for display
  const getOccupancyText = () => {
    const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0)
    const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0)
    const totalGuests = totalAdults + totalChildren

    const guestText = totalGuests === 1 ? 'guest' : 'guests'
    return `${totalGuests} ${guestText}`
  }

  return (
    <div
      onClick={onClick}
      className="border-border bg-card mx-1 cursor-pointer rounded-full border py-2 shadow-md transition-all duration-200 ease-in-out hover:shadow-lg active:scale-[0.98]"
    >
      {/* Main destination line */}
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1">
          <p className="text-foreground overflow-hidden text-[0.825rem] leading-tight font-semibold text-ellipsis whitespace-nowrap">
            {selectedDestination ? selectedDestination.name : 'Where to?'}
          </p>
        </div>
      </div>

      {/* Date and Guests info */}
      <div className="flex items-center justify-center gap-0.75">
        {/* Dates */}
        <span
          className={`text-xs ${dateRange.checkIn ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}
        >
          {getDateRangeText()}
        </span>
        {/* Separator */}
        <span className="text-muted-foreground/50 text-xs">•</span>
        {/* Guests */}
        <span className="text-muted-foreground text-xs">{getOccupancyText()}</span>
      </div>
    </div>
  )
}
