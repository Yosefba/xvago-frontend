'use client';

import { ReactNode, useCallback, useEffect, useTransition } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { create } from 'zustand';
import { slugify } from '@/lib/slugify';
import { RoomOccupancyConfig } from '@/types/general';
import { SearchOption } from '@/types/search';
import { formatDate, parseGuests, serializeGuests } from '@/lib/search/params';

interface DateRange {
  checkIn: Date | null;
  checkOut: Date | null;
}

const DEFAULT_OCCUPANCY: RoomOccupancyConfig = [{ adults: 2, children: [] }];

interface SearchContextProps {
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  occupancy: RoomOccupancyConfig;
  setOccupancy: (config: RoomOccupancyConfig) => void;
  selectedDestination: SearchOption | null;
  setSelectedDestination: (destination: SearchOption | null) => void;
  isNavigationPending: boolean;
  getCheckInString: () => string | null;
  getCheckOutString: () => string | null;
  resetSearch: () => void;
  performSearch: () => void;
  updateSearchParams: (params: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => void;
}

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

const toDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const ensureValidDateRange = (checkIn: Date | null, checkOut: Date | null): DateRange => {
  const safeCheckIn = checkIn ?? getDefaultCheckIn();
  const nextDay = getDefaultCheckOut(safeCheckIn);
  const safeCheckOut = checkOut && checkOut > safeCheckIn ? checkOut : nextDay;
  return { checkIn: safeCheckIn, checkOut: safeCheckOut };
};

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

type SearchState = {
  dateRange: DateRange;
  occupancy: RoomOccupancyConfig;
  selectedDestination: SearchOption | null;
  setDateRange: (range: DateRange) => void;
  setOccupancy: (config: RoomOccupancyConfig) => void;
  setSelectedDestination: (destination: SearchOption | null) => void;
  reset: () => void;
};

const useSearchStore = create<SearchState>(set => ({
  dateRange: {
    checkIn: getDefaultCheckIn(),
    checkOut: getDefaultCheckOut(),
  },
  occupancy: DEFAULT_OCCUPANCY.map(room => ({ ...room, children: [...room.children] })),
  selectedDestination: null,
  setDateRange: range => set({ dateRange: range }),
  setOccupancy: config => set({ occupancy: config }),
  setSelectedDestination: destination => set({ selectedDestination: destination }),
  reset: () =>
    set({
      dateRange: { checkIn: getDefaultCheckIn(), checkOut: getDefaultCheckOut() },
      occupancy: DEFAULT_OCCUPANCY.map(room => ({ ...room, children: [...room.children] })),
      selectedDestination: null,
    }),
}));

const useSyncFromUrl = () => {
  const searchParams = useSearchParams();
  const setDateRange = useSearchStore(state => state.setDateRange);
  const setOccupancy = useSearchStore(state => state.setOccupancy);

  useEffect(() => {
    const rawCheckIn = searchParams?.get('checkIn');
    const rawCheckOut = searchParams?.get('checkOut');
    const rawGuests = searchParams?.get('guests');

    if (rawCheckIn || rawCheckOut) {
      const range = ensureValidDateRange(toDate(rawCheckIn), toDate(rawCheckOut));
      setDateRange(range);
    }

    if (rawGuests) {
      const guests = parseGuests(rawGuests);
      if (guests) {
        setOccupancy(guests);
      }
    }
  }, [searchParams, setDateRange, setOccupancy]);
};

export function SearchProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export const useSearch = (): SearchContextProps => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const [isNavigationPending, startTransition] = useTransition();

  useSyncFromUrl();

  const locale = (params?.locale as string) || 'en';
  const countryName = params?.countryName as string | undefined;
  const regionName = params?.regionName as string | undefined;
  const regionId = params?.regionId as string | undefined;
  const hotelId = params?.hotelId as string | undefined;

  const { dateRange, setDateRange, occupancy, setOccupancy, selectedDestination, setSelectedDestination, reset } = useSearchStore();

  const getCheckInString = useCallback((): string | null => formatDate(dateRange.checkIn), [dateRange.checkIn]);
  const getCheckOutString = useCallback((): string | null => formatDate(dateRange.checkOut), [dateRange.checkOut]);

  const buildQueryString = useCallback(() => {
    const query = new URLSearchParams();
    const checkIn = getCheckInString();
    const checkOut = getCheckOutString();

    if (checkIn) query.set('checkIn', checkIn);
    if (checkOut) query.set('checkOut', checkOut);

    const guestsParam = serializeGuests(occupancy);

    if (guestsParam) query.set('guests', guestsParam);

    return query.toString();
  }, [getCheckInString, getCheckOutString, occupancy]);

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
  }, [countryName, hotelId, regionId, regionName, searchParams, setSelectedDestination]);

  const performSearch = useCallback(() => {
    if (!selectedDestination) return;

    const query = buildQueryString();
    const suffix = query ? `?${query}` : '';

    startTransition(() => {
      if (selectedDestination.type === 'hotel') {
        const slug = slugify(selectedDestination.name || selectedDestination.hid || selectedDestination.id);
        const slugWithId = `${slug}-${selectedDestination.hid}`;
        router.push(`/${locale}/hotels/${slugWithId}${suffix}`);
      } else {
        router.push(
          `/${locale}/country/${selectedDestination.country_name}/${encodeURI(selectedDestination.name)}/${selectedDestination.id}${suffix}`,
        );
      }
    });
  }, [buildQueryString, locale, router, selectedDestination, startTransition]);

  const updateSearchParams = useCallback(
    (params: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => {
      if (params.dateRange !== undefined) {
        setDateRange(params.dateRange);
      }
      if (params.occupancy !== undefined) {
        setOccupancy(params.occupancy);
      }
    },
    [setDateRange, setOccupancy],
  );

  return {
    dateRange,
    setDateRange,
    occupancy,
    setOccupancy,
    selectedDestination,
    setSelectedDestination,
    isNavigationPending,
    getCheckInString,
    getCheckOutString,
    resetSearch: reset,
    performSearch,
    updateSearchParams,
  };
};
