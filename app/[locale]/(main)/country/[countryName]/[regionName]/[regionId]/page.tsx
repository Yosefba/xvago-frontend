'use client';

import { useCallback, useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, TriangleAlert } from 'lucide-react';
import { HotelList } from '@/components/DialogButton/HotelList';
import { useRegionSearch } from '@/hooks/useRegionSearch';
import { RoomOccupancyConfig } from '@/types/general';

const DEFAULT_OCCUPANCY: RoomOccupancyConfig = [{ adults: 2, children: [] }];

const parseDate = (value: string | null): Date | null => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const ensureValidDateRange = (checkIn: Date | null, checkOut: Date | null) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const safeCheckIn = checkIn ?? today;

  const nextDay = new Date(safeCheckIn);
  nextDay.setDate(safeCheckIn.getDate() + 1);
  nextDay.setHours(0, 0, 0, 0);

  const safeCheckOut = checkOut && checkOut > safeCheckIn ? checkOut : nextDay;
  return { checkIn: safeCheckIn, checkOut: safeCheckOut };
};

const formatDate = (date: Date | null) => {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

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

  return rooms.length ? rooms : null;
};

/**
 * RegionSearchPage displays hotel search results for a specific region
 *
 * Route: /[locale]/hotels/[countryName]/[regionName]/[regionId]
 * Example: /en/hotels/Greece/Crete/12345
 */
export default function RegionSearchPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const countryName = params?.countryName as string;
  const regionName = params?.regionName as string;
  const regionId = params?.regionId as string;

  const { checkIn, checkOut, occupancy } = useMemo(() => {
    const range = ensureValidDateRange(parseDate(searchParams?.get('checkIn')), parseDate(searchParams?.get('checkOut')));
    const guests = parseOccupancy(searchParams?.get('guests')) ?? DEFAULT_OCCUPANCY;
    return {
      checkIn: formatDate(range.checkIn),
      checkOut: formatDate(range.checkOut),
      occupancy: guests,
    };
  }, [searchParams]);

  // Use the region search hook for all state management
  const {
    allHotels,
    totalHotels,
    loading,
    loadingMore,
    error,
    hasMore,
    searchId,
    // Filter-related
    filters,
    updateFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
    availableFilters,
    loadingFilters,
    applyingFilters,
    // Actions
    loadMoreHotels,
  } = useRegionSearch({
    regionId: parseInt(regionId, 10),
    regionName: decodeURIComponent(regionName),
    checkIn: checkIn || '',
    checkOut: checkOut || '',
    guests: occupancy,
  });

  // Calculate number of nights
  const calculateNights = useCallback((): number => {
    if (!checkIn || !checkOut) return 1;

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  }, [checkIn, checkOut]);

  // Calculate total guests
  const getTotalGuests = useCallback((): number => {
    return occupancy.reduce((total, room) => {
      return total + room.adults + room.children.length;
    }, 0);
  }, [occupancy]);

  // Loading state
  if (loading) {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-6">
            <div className="text-center">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm text-muted-foreground">Searching hotels in {decodeURIComponent(regionName)}...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div className="mx-auto max-w-6xl px-4 py-6">
            <Alert variant="destructive" className="border-destructive/60 bg-destructive/10">
              <AlertTitle className="flex items-center gap-2 text-base font-semibold">
                <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                Error loading hotels
              </AlertTitle>
              <AlertDescription className="text-sm leading-relaxed text-destructive-foreground/90">{error}</AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  // Results view
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <HotelList
            hotels={allHotels}
            onLoadMore={loadMoreHotels}
            hasMore={hasMore}
            isLoading={loadingMore}
            initialLoading={loading}
            searchId={searchId}
            scrollKey={`region-${regionId}`}
            filters={filters}
            availableFilters={availableFilters}
            loadingFilters={loadingFilters}
            applyingFilters={applyingFilters}
            activeFilterCount={activeFilterCount}
            hasFilters={hasFilters}
            onFilterChange={updateFilter}
            onClearFilters={clearFilters}
          />
        </div>
      </div>
    </div>
  );
}
