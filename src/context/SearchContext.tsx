import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { RoomOccupancyConfig } from '../types/general';

interface DateRange {
  checkIn: Date | null;
  checkOut: Date | null;
}

interface SearchContextProps {
  // Date range
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;

  // Occupancy
  occupancy: RoomOccupancyConfig;
  setOccupancy: (config: RoomOccupancyConfig) => void;

  // Helper methods
  getCheckInString: () => string | null;
  getCheckOutString: () => string | null;
  resetSearch: () => void;

  // Batch update - useful for syncing with external search params
  updateSearchParams: (params: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => void;
}

const SearchContext = createContext<SearchContextProps | undefined>(undefined);

const getDefaultCheckIn = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const getDefaultCheckOut = (): Date => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
};

export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [dateRange, setDateRange] = useState<DateRange>({
    checkIn: getDefaultCheckIn(),
    checkOut: getDefaultCheckOut(),
  });

  const [occupancy, setOccupancy] = useState<RoomOccupancyConfig>([
    { adults: 2, children: [] },
  ]);

  const getCheckInString = useCallback((): string | null => {
    if (!dateRange.checkIn) return null;
    const year = dateRange.checkIn.getFullYear();
    const month = String(dateRange.checkIn.getMonth() + 1).padStart(2, '0');
    const day = String(dateRange.checkIn.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [dateRange.checkIn]);

  const getCheckOutString = useCallback((): string | null => {
    if (!dateRange.checkOut) return null;
    const year = dateRange.checkOut.getFullYear();
    const month = String(dateRange.checkOut.getMonth() + 1).padStart(2, '0');
    const day = String(dateRange.checkOut.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [dateRange.checkOut]);

  const resetSearch = useCallback(() => {
    setDateRange({
      checkIn: getDefaultCheckIn(),
      checkOut: getDefaultCheckOut(),
    });
    setOccupancy([{ adults: 2, children: [] }]);
  }, []);

  const updateSearchParams = useCallback((params: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => {
    if (params.dateRange !== undefined) {
      setDateRange(params.dateRange);
    }
    if (params.occupancy !== undefined) {
      setOccupancy(params.occupancy);
    }
  }, []);

  return (
    <SearchContext.Provider
      value={{
        dateRange,
        setDateRange,
        occupancy,
        setOccupancy,
        getCheckInString,
        getCheckOutString,
        resetSearch,
        updateSearchParams,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = (): SearchContextProps => {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch must be used within SearchProvider');
  return ctx;
};
