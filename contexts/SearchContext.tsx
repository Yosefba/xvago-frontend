'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { RoomOccupancyConfig } from '../types/general';
import { SearchOption } from '../types/search';
import { slugify } from '@/lib/slugify';

interface DateRange {
  checkIn: Date | null;
  checkOut: Date | null;
}

const DEFAULT_OCCUPANCY: RoomOccupancyConfig = [{ adults: 2, children: [] }];

interface SearchContextProps {
  // Date range
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;

  // Occupancy
  occupancy: RoomOccupancyConfig;
  setOccupancy: (config: RoomOccupancyConfig) => void;

  // Selected destination
  selectedDestination: SearchOption | null;
  setSelectedDestination: (destination: SearchOption | null) => void;

  // Helper methods
  getCheckInString: () => string | null;
  getCheckOutString: () => string | null;
  resetSearch: () => void;
  performSearch: () => void;

  // Batch update - useful for syncing with external search params
  updateSearchParams: (params: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => void;
}

const SearchContext = createContext<SearchContextProps | undefined>(undefined);

const getDefaultCheckIn = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const getDefaultCheckOut = (fromDate?: Date): Date => {
  const base = fromDate ? new Date(fromDate) : new Date();
  const tomorrow = new Date(base);
  tomorrow.setDate(base.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
};

const serializeOccupancy = (config: RoomOccupancyConfig): string =>
  config
    .map(room => {
      const childrenPart = room.children?.length ? room.children.join('.') : '';
      return childrenPart ? `${room.adults}-${childrenPart}` : `${room.adults}`;
    })
    .join('|');

const parseOccupancy = (raw: string | null): RoomOccupancyConfig | null => {
  if (!raw) return null;

  const rooms = raw
    .split('|')
    .map(room => {
      const [adultsPart, childrenPart] = room.split('-');
      const adults = parseInt(adultsPart, 10);
      if (!Number.isFinite(adults) || adults <= 0) return null;

      const children = childrenPart?.length
        ? childrenPart
            .split('.')
            .filter(part => part !== '')
            .map(age => parseInt(age, 10))
            .filter(Number.isFinite)
        : [];

      return { adults, children };
    })
    .filter((room): room is NonNullable<typeof room> => Boolean(room));

  if (!rooms.length) return null;
  return rooms;
};

const parseDateParam = (value: string | null): Date | null => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const ensureValidDateRange = (checkIn: Date | null, checkOut: Date | null): DateRange => {
  const safeCheckIn = checkIn ?? getDefaultCheckIn();
  let safeCheckOut = checkOut ?? getDefaultCheckOut(safeCheckIn);

  // Ensure checkOut is at least one day after checkIn
  if (safeCheckOut <= safeCheckIn) {
    safeCheckOut = getDefaultCheckOut(safeCheckIn);
  }

  return { checkIn: safeCheckIn, checkOut: safeCheckOut };
};

const dateRangeEquals = (a: DateRange, b: DateRange) =>
  (a.checkIn?.getTime() ?? 0) === (b.checkIn?.getTime() ?? 0) && (a.checkOut?.getTime() ?? 0) === (b.checkOut?.getTime() ?? 0);

const occupancyEquals = (a: RoomOccupancyConfig, b: RoomOccupancyConfig) => JSON.stringify(a) === JSON.stringify(b);

export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = (params?.locale as string) || 'en';
  const countryName = params?.countryName as string | undefined;
  const regionName = params?.regionName as string | undefined;
  const regionId = params?.regionId as string | undefined;
  const hotelId = params?.hotelId as string | undefined;

  const [dateRange, setDateRange] = useState<DateRange>(() => {
    const checkInParam = parseDateParam(searchParams?.get('checkIn'));
    const checkOutParam = parseDateParam(searchParams?.get('checkOut'));
    return ensureValidDateRange(checkInParam, checkOutParam);
  });

  const [occupancy, setOccupancy] = useState<RoomOccupancyConfig>(
    () => parseOccupancy(searchParams?.get('guests')) ?? DEFAULT_OCCUPANCY.map(room => ({ ...room, children: [...room.children] })),
  );

  const parseHotelSlug = (raw: string | undefined): { id: string | undefined; nameFromSlug: string | undefined } => {
    if (!raw) return { id: undefined, nameFromSlug: undefined };
    const trimmed = decodeURIComponent(raw);
    const parts = trimmed.split('-');
    if (parts.length < 2) {
      return { id: trimmed, nameFromSlug: undefined };
    }
    const id = parts.pop();
    const nameFromSlug = parts.join('-').replace(/-/g, ' ');
    return { id, nameFromSlug };
  };

  const [selectedDestination, setSelectedDestination] = useState<SearchOption | null>(null);

  // Derive the destination from the URL so shared links keep the widget usable
  useEffect(() => {
    if (regionId && regionName) {
      setSelectedDestination({
        id: regionId,
        name: decodeURIComponent(regionName),
        type: 'destination',
        country_name: countryName ? decodeURIComponent(countryName) : '',
        country_code: '',
      });
      return;
    }

    const { id: parsedHotelId, nameFromSlug } = parseHotelSlug(hotelId);
    const hotelNameParam = searchParams?.get('hotelName');

    if (parsedHotelId) {
      setSelectedDestination({
        id: parsedHotelId,
        hid: parsedHotelId,
        name: hotelNameParam
          ? decodeURIComponent(hotelNameParam)
          : nameFromSlug
            ? decodeURIComponent(nameFromSlug)
            : decodeURIComponent(parsedHotelId),
        region_id: '',
        regionName: '',
        type: 'hotel',
      });
    }
  }, [countryName, regionId, regionName, hotelId, searchParams]);

  // Keep state in sync with URL query parameters so links are shareable/restorable
  useEffect(() => {
    const rawCheckIn = searchParams?.get('checkIn');
    const rawCheckOut = searchParams?.get('checkOut');
    const rawGuests = searchParams?.get('guests');

    if (rawCheckIn || rawCheckOut) {
      const nextRange = ensureValidDateRange(parseDateParam(rawCheckIn), parseDateParam(rawCheckOut));
      setDateRange(prev => (dateRangeEquals(prev, nextRange) ? prev : nextRange));
    }

    if (rawGuests) {
      const nextOccupancy = parseOccupancy(rawGuests);
      if (nextOccupancy) {
        setOccupancy(prev => (occupancyEquals(prev, nextOccupancy) ? prev : nextOccupancy));
      }
    }
  }, [searchParams]);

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
    setOccupancy(DEFAULT_OCCUPANCY.map(room => ({ ...room, children: [...room.children] })));
    setSelectedDestination(null);
  }, []);

  const buildQueryString = useCallback(() => {
    const query = new URLSearchParams();

    const checkIn = getCheckInString();
    const checkOut = getCheckOutString();

    if (checkIn) query.set('checkIn', checkIn);
    if (checkOut) query.set('checkOut', checkOut);

    const guestsParam = serializeOccupancy(occupancy);
    if (guestsParam) query.set('guests', guestsParam);

    return query.toString();
  }, [getCheckInString, getCheckOutString, occupancy]);

  const performSearch = useCallback(() => {
    if (!selectedDestination) return;

    const query = buildQueryString();
    const suffix = query ? `?${query}` : '';

    // Navigate based on destination type
    if (selectedDestination.type === 'hotel') {
      const slug = slugify(selectedDestination.name || selectedDestination.hid || selectedDestination.id);
      const slugWithId = `${slug}-${selectedDestination.hid}`;
      router.push(`/${locale}/hotels/${slugWithId}${suffix}`);
    } else {
      router.push(
        `/${locale}/country/${selectedDestination.country_name}/${encodeURI(selectedDestination.name)}/${selectedDestination.id}${suffix}`,
      );
    }
  }, [selectedDestination, router, locale, buildQueryString]);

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
        selectedDestination,
        setSelectedDestination,
        getCheckInString,
        getCheckOutString,
        resetSearch,
        performSearch,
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
