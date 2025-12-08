'use client';

import { useCallback } from 'react';
import { useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Box, Container, Typography, CircularProgress, Alert } from '@mui/material';
import { motion } from 'framer-motion';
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
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
          }}
        >
          <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
            <Box sx={{ textAlign: 'center' }}>
              <CircularProgress size={48} />
              <Typography variant="body1" sx={{ mt: 2 }}>
                Searching hotels in {decodeURIComponent(regionName)}...
              </Typography>
            </Box>
          </Container>
        </Box>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
          }}
        >
          <Container maxWidth="xl" sx={{ py: 4 }}>
            <Alert severity="error">
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Error loading hotels
              </Typography>
              <Typography variant="body2">{error}</Typography>
            </Alert>
          </Container>
        </Box>
      </Box>
    );
  }

  // Results view
  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}

      {/* Hotel List with virtualization */}
      <Box sx={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        <HotelList
          hotels={allHotels}
          onLoadMore={loadMoreHotels}
          hasMore={hasMore}
          isLoading={loadingMore}
          initialLoading={loading}
          searchId={searchId}
          scrollKey={`region-${regionId}`}
          // Filter props
          filters={filters}
          availableFilters={availableFilters}
          loadingFilters={loadingFilters}
          applyingFilters={applyingFilters}
          activeFilterCount={activeFilterCount}
          hasFilters={hasFilters}
          onFilterChange={updateFilter}
          onClearFilters={clearFilters}
        />
      </Box>
    </Box>
  );
}
