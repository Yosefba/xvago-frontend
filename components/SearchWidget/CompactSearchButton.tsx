'use client';

import React from 'react';
import { format } from 'date-fns';
import { useSearch } from '../../contexts/SearchContext';

interface CompactSearchButtonProps {
  onClick: () => void;
}

export const CompactSearchButton: React.FC<CompactSearchButtonProps> = ({ onClick }) => {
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
    <div
      onClick={onClick}
      className="mx-1 py-2 rounded-full cursor-pointer transition-all duration-200 ease-in-out border border-border bg-card shadow-md hover:shadow-lg active:scale-[0.98]"
    >
      {/* Main destination line */}
      <div className="flex items-center gap-1">
        <div className="flex-1 min-w-0">
          <p className="text-[0.825rem] font-semibold text-foreground overflow-hidden text-ellipsis whitespace-nowrap leading-tight">
            {selectedDestination ? selectedDestination.name : 'Where to?'}
          </p>
        </div>
      </div>

      {/* Date and Guests info */}
      <div className="flex gap-0.75 justify-center items-center">
        {/* Dates */}
        <span className={`text-xs ${dateRange.checkIn ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}>{getDateRangeText()}</span>
        {/* Separator */}
        <span className="text-xs text-muted-foreground/50">•</span>
        {/* Guests */}
        <span className="text-xs text-muted-foreground">{getOccupancyText()}</span>
      </div>
    </div>
  );
};
