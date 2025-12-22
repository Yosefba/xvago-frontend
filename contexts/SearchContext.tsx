'use client';

import { ReactNode, useCallback, useEffect, useTransition } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { create } from 'zustand';
import { slugify } from '@/lib/slugify';
import type { RoomOccupancyConfig } from '@/types/general';
import type { SearchOption } from '@/types/search';
import {
  formatDate,
  parseDate,
  getDefaultCheckIn,
  getDefaultCheckOut,
  ensureValidDateRange,
  type DateRange,
} from '@/lib/search/dates';
import { parseOccupancy, serializeOccupancy, DEFAULT_OCCUPANCY, cloneOccupancy } from '@/lib/search/occupancy';
import { parseHotelSlug } from '@/lib/search/hotel-slug';

interface SearchOptions {
  useCSR?: boolean;
}

interface SearchContextProps {
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  occupancy: RoomOccupancyConfig;
  setOccupancy: (config: RoomOccupancyConfig) => void;
  selectedDestination: SearchOption | null;
  setSelectedDestination: (destination: SearchOption | null) => void;
  isNavigationPending: boolean;
  getCheckInString: () => string;
  getCheckOutString: () => string;
  resetSearch: () => void;
  performSearch: (options?: SearchOptions) => void;
  navigateToHotel: (hotelId: string | number, hotelName: string, options?: SearchOptions) => void;
  updateSearchParams: (params: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => void;
}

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
  occupancy: cloneOccupancy(DEFAULT_OCCUPANCY),
  selectedDestination: null,
  setDateRange: range => set({ dateRange: range }),
  setOccupancy: config => set({ occupancy: config }),
  setSelectedDestination: destination => set({ selectedDestination: destination }),
  reset: () =>
    set({
      dateRange: { checkIn: getDefaultCheckIn(), checkOut: getDefaultCheckOut() },
      occupancy: cloneOccupancy(DEFAULT_OCCUPANCY),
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
      const range = ensureValidDateRange(parseDate(rawCheckIn), parseDate(rawCheckOut));
      setDateRange(range);
    }

    if (rawGuests) {
      const guests = parseOccupancy(rawGuests);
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

  const getCheckInString = useCallback((): string => formatDate(dateRange.checkIn), [dateRange.checkIn]);
  const getCheckOutString = useCallback((): string => formatDate(dateRange.checkOut), [dateRange.checkOut]);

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

  // Sync destination from URL params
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

  /**
   * Navigate to search results page
   * @param options.useCSR - If true, navigates to CSR route (/s/) for interactive search
   */
  const performSearch = useCallback(
    (options?: SearchOptions) => {
      if (!selectedDestination) return;

      const query = buildQueryString();
      const suffix = query ? `?${query}` : '';
      const routePrefix = options?.useCSR ? '/s' : '';

      startTransition(() => {
        if (selectedDestination.type === 'hotel') {
          const slug = slugify(selectedDestination.name || selectedDestination.hid || selectedDestination.id);
          const slugWithId = `${slug}-${selectedDestination.hid}`;
          router.push(`/${locale}${routePrefix}/hotels/${slugWithId}${suffix}`);
        } else {
          router.push(
            `/${locale}${routePrefix}/country/${selectedDestination.country_name}/${encodeURI(selectedDestination.name)}/${selectedDestination.id}${suffix}`,
          );
        }
      });
    },
    [buildQueryString, locale, router, selectedDestination, startTransition],
  );

  /**
   * Navigate directly to a hotel page
   * @param hotelId - Hotel ID
   * @param hotelName - Hotel name for URL slug
   * @param options.useCSR - If true, navigates to CSR route (/s/) for interactive navigation
   */
  const navigateToHotel = useCallback(
    (hotelId: string | number, hotelName: string, options?: SearchOptions) => {
      const query = buildQueryString();
      const suffix = query ? `?${query}` : '';
      const routePrefix = options?.useCSR ? '/s' : '';
      const slug = slugify(hotelName || `${hotelId}`);
      const slugWithId = `${slug}-${hotelId}`;

      startTransition(() => {
        router.push(`/${locale}${routePrefix}/hotels/${slugWithId}${suffix}`);
      });
    },
    [buildQueryString, locale, router, startTransition],
  );

  const updateSearchParams = useCallback(
    (newParams: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => {
      if (newParams.dateRange !== undefined) {
        setDateRange(newParams.dateRange);
      }
      if (newParams.occupancy !== undefined) {
        setOccupancy(newParams.occupancy);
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
    navigateToHotel,
    updateSearchParams,
  };
};

// Legacy exports for backward compatibility
export { parseOccupancy as parseGuests, serializeOccupancy as serializeGuests } from '@/lib/search/occupancy';
