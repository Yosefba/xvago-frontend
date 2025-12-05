'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Box, Container, Typography, CircularProgress, Alert } from '@mui/material';
import { motion } from 'framer-motion';
import { hotelsSearch, getSearchPage, HotelDto } from '@/lib/api/hotels';
import { HotelList } from '@/components/Hotels/HotelList';
import { useSearch } from '@/contexts/SearchContext';

/**
 * RegionSearchPage displays hotel search results for a specific region
 *
 * Route: /[locale]/hotels/[countryName]/[regionName]/[regionId]
 * Example: /en/hotels/Greece/Crete/12345
 */
export default function RegionSearchPage() {
  const params = useParams();
  const countryName = params?.countryName as string;
  const regionName = params?.regionName as string;
  const regionId = params?.regionId as string;

  const { getCheckInString, getCheckOutString, occupancy } = useSearch();

  // State management
  const [allHotels, setAllHotels] = useState<HotelDto[]>([]);
  const [pagination, setPagination] = useState<{ page: number; pageSize: number; totalPages: number } | null>(null);
  const [searchId, setSearchId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalHotels, setTotalHotels] = useState<number>();


  // Calculate number of nights
  const calculateNights = useCallback((): number => {
    const checkIn = getCheckInString();
    const checkOut = getCheckOutString();
    if (!checkIn || !checkOut) return 1;

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  }, [getCheckInString, getCheckOutString]);

  // Calculate total guests
  const getTotalGuests = useCallback((): number => {
    return occupancy.reduce((total, room) => {
      return total + room.adults + room.children.length;
    }, 0);
  }, [occupancy]);

  // Initial search when component mounts or search params change
  useEffect(() => {
    const checkIn = getCheckInString();
    const checkOut = getCheckOutString();

    if (!regionId || !checkIn || !checkOut) {
      setError('Missing required search parameters');
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    // Build search metadata with region_id
    const searchMetadata = {
      region_id: parseInt(regionId, 10),
      region_name: decodeURIComponent(regionName),
      check_in: checkIn,
      check_out: checkOut,
      guests: occupancy,
    };

    hotelsSearch(searchMetadata)
      .then(result => {
        if (isMounted) {
          setAllHotels(result.hotels);
          setPagination(result.pagination);
          setSearchId(result.searchId);
          setTotalHotels(result.total);
        }
      })
      .catch(error => {
        console.error('Failed to fetch hotels:', error);
        if (isMounted) {
          setError('Failed to load hotels. Please try again.');
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [regionId, regionName, getCheckInString, getCheckOutString, occupancy, calculateNights, getTotalGuests]);


  // Load more hotels for infinite scroll
  const loadMoreHotels = useCallback(async () => {
    if (!searchId || !pagination || loadingMore) return;
    if (pagination.page >= pagination.totalPages) return;

    setLoadingMore(true);

    try {
      const nextPage = pagination.page + 1;
      const result = await getSearchPage(searchId, nextPage, 20);

      setAllHotels(prev => [...prev, ...result.hotels]);
      setPagination(result.pagination);
    } catch (error) {
      console.error('Failed to load more hotels:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [searchId, pagination, loadingMore]);

  const hasMore = pagination ? pagination.page < pagination.totalPages : false;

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
      <Container maxWidth="xl" sx={{ pt: 4, pb: 2 }}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
              Hotels in {decodeURIComponent(regionName)}, {decodeURIComponent(countryName)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {totalHotels} hotels found • {calculateNights()} {calculateNights() === 1 ? 'night' : 'nights'} • {getTotalGuests()}{' '}
              {getTotalGuests() === 1 ? 'guest' : 'guests'}
            </Typography>
          </Box>
        </motion.div>
      </Container>

      {/* Hotel List with virtualization */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <HotelList
          hotels={allHotels}
          onLoadMore={loadMoreHotels}
          hasMore={hasMore}
          isLoading={loadingMore}
          searchId={searchId}
          scrollKey={`region-${regionId}`}
        />
      </Box>
    </Box>
  );
}
