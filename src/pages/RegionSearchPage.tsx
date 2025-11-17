import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, CircularProgress } from '@mui/material';
import { hotelsSearch, getSearchPage, getAvailableFilters } from '../api/hotelApi';
import { HotelDto, AvailableFilters } from '../types/searchResultDto';
import { HotelList } from '../components/DialogButton/HotelList';
import { useSearch } from '../context/SearchContext';
import { useFilters } from '../hooks/useFilters';

/**
 * RegionSearchPage displays hotel search results for a specific region.
 * It uses the region_id from URL params to perform the search and renders
 * the HotelList component with all necessary context.
 */
export const RegionSearchPage = () => {
  const { countryName, regionName, regionId } = useParams<{ countryName: string; regionName: string; regionId: string }>();
  const navigate = useNavigate();
  const { getCheckInString, getCheckOutString, occupancy } = useSearch();

  // State management (pattern from useHotelsDialog)
  const [allHotels, setAllHotels] = useState<HotelDto[]>([]);
  const [pagination, setPagination] = useState<{ page: number; pageSize: number; totalPages: number } | null>(null);
  const [searchId, setSearchId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter management
  const { filters, updateFilter, clearFilters, hasFilters, activeFilterCount } = useFilters();
  const [availableFilters, setAvailableFilters] = useState<AvailableFilters | null>(null);
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [applyingFilters, setApplyingFilters] = useState(false);

  // Debounce timer ref for filter changes
  const filterDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      region_name: regionName,
      check_in: checkIn,
      check_out: checkOut,
      guests: occupancy,
      numberOfNights: calculateNights(),
      numberOfGuests: getTotalGuests(),
    };

    hotelsSearch(searchMetadata)
      .then(result => {
        if (isMounted) {
          setAllHotels(result.hotels);
          setPagination(result.pagination);
          setSearchId(result.searchId);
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

  // Fetch available filters when searchId is available
  useEffect(() => {
    if (!searchId) return;

    let isMounted = true;
    setLoadingFilters(true);

    getAvailableFilters(searchId)
      .then(filters => {
        if (isMounted) {
          setAvailableFilters(filters);
        }
      })
      .catch(error => {
        console.error('Failed to fetch available filters:', error);
      })
      .finally(() => {
        if (isMounted) {
          setLoadingFilters(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [searchId]);

  // Apply filters with debouncing
  useEffect(() => {
    if (!searchId) return;

    // Clear any existing timeout
    if (filterDebounceRef.current) {
      clearTimeout(filterDebounceRef.current);
    }

    // Debounce filter changes (300ms for price filters, immediate for checkboxes)
    const shouldDebounce = filters.minPrice || filters.maxPrice;
    const debounceTime = shouldDebounce ? 300 : 0;

    filterDebounceRef.current = setTimeout(async () => {
      setApplyingFilters(true);

      try {
        const result = await getSearchPage(searchId, 1, 20, filters);
        setAllHotels(result.hotels);
        setPagination(result.pagination);
      } catch (error) {
        console.error('Failed to apply filters:', error);
      } finally {
        setApplyingFilters(false);
      }
    }, debounceTime);

    return () => {
      if (filterDebounceRef.current) {
        clearTimeout(filterDebounceRef.current);
      }
    };
  }, [filters, searchId]);

  // Load more hotels for infinite scroll
  const loadMoreHotels = useCallback(async () => {
    if (!searchId || !pagination || loadingMore) return;
    if (pagination.page >= pagination.totalPages) return;

    setLoadingMore(true);

    try {
      const nextPage = pagination.page + 1;
      const result = await getSearchPage(searchId, nextPage, 20, filters);

      setAllHotels(prev => [...prev, ...result.hotels]);
      setPagination(result.pagination);
    } catch (error) {
      console.error('Failed to load more hotels:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [searchId, pagination, loadingMore, filters]);

  const hasMore = pagination ? pagination.page < pagination.totalPages : false;

  // Loading state
  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={48} />
          <Typography variant="body1" sx={{ mt: 2 }}>
            Searching hotels in {regionName}...
          </Typography>
        </Box>
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" color="error">
            {error}
          </Typography>
        </Box>
      </Container>
    );
  }

  // No results
  if (allHotels.length === 0) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6">
            No hotels found in {regionName}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Try adjusting your search dates or filters
          </Typography>
        </Box>
      </Container>
    );
  }

  // Results view
  return (
    <Container maxWidth="xl" sx={{ py: 2, height: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" component="h1" gutterBottom>
          Hotels in {regionName}, {countryName}
        </Typography>
        {pagination && (
          <Typography variant="body2" color="text.secondary">
            {pagination.page * pagination.pageSize > allHotels.length
              ? allHotels.length
              : allHotels.length} of {pagination.pageSize * pagination.totalPages} hotels
          </Typography>
        )}
      </Box>

      {/* Hotel List */}
      <Box sx={{ height: 'calc(100% - 80px)' }}>
        <HotelList
          hotels={allHotels}
          onLoadMore={loadMoreHotels}
          hasMore={hasMore}
          isLoading={loadingMore}
          isDialogOpen={true}
          scrollKey={`region-${regionId}`}
          searchId={searchId}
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
    </Container>
  );
};
