import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { hotelsSearch, getSearchPage, getAvailableFilters } from '../../api/hotelApi';
import { getHotelDetailsResponse } from '../../types/responses';
import { SearchResultDto, HotelDto, AvailableFilters, HotelFilters } from '../../types/searchResultDto';
import { useFilters } from '../../hooks/useFilters';
import { RoomOccupancyConfig } from '../../types/general';

interface SearchMetadata {
  component: '60ca7d1876f175e9e61c55003b551cb8';
  text: string;
  check_in: string;
  check_out: string;
  destination: string;
  guests: RoomOccupancyConfig;
  numberOfNights: number;
  numberOfGuests: number;
  summery: string;
  hotel_name?: string; // Optional: only for find_hotel_by_name
  destinationPhoto?: {
    previewURL: string;
    webformatURL: string;
    largeImageURL: string;
  };
}

interface UseHotelsDialogParams {
  chatId: string | undefined;
  messageId: string | undefined;
  id: string;
  metadata: SearchMetadata;
  initialData: SearchResultDto;
}

/**
 * useHotelsDialog manages the state and navigation logic for the hotels dialog.
 * It handles:
 * - Opening/closing the dialog
 * - Fetching hotel data when the dialog opens
 * - Infinite scroll pagination with getSearchPage
 * - Navigation between hotel list, detail, and payment views using URL-based routing
 */
export function useHotelsDialog({ chatId, messageId, id, metadata, initialData }: UseHotelsDialogParams) {
  const location = useLocation();
  const navigate = useNavigate();
  const { hotelId } = useParams<{ hotelId?: string }>();

  // Determine if dialog is open based on URL pattern
  const open = useMemo(() => {
    return location.pathname.includes(`/${id}/hotels`);
  }, [location.pathname, id]);

  // Determine if we're on the payment page
  const isPaymentPage = useMemo(() => {
    return location.pathname.endsWith('/payment');
  }, [location.pathname]);

  const [allHotels, setAllHotels] = useState<HotelDto[]>(initialData?.hotels || []);
  const [pagination, setPagination] = useState(initialData?.pagination);
  const [searchId, setSearchId] = useState<string>(initialData?.searchId || '');
  const [selectedHotel, setSelectedHotel] = useState<getHotelDetailsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(!!initialData?.hotels?.length);

  // Filter management with URL synchronization
  // Note: readFromUrlOnInit is false to prevent loading stale filters from previous dialog sessions
  const { filters, updateFilter, removeFilter, clearFilters, hasFilters, activeFilterCount } = useFilters({
    syncWithUrl: true,
    readFromUrlOnInit: false
  });
  const [availableFilters, setAvailableFilters] = useState<AvailableFilters | null>(null);
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [applyingFilters, setApplyingFilters] = useState(false);

  // Debounce timer ref for filter changes
  const filterDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track the previous filters to detect actual changes (not just initialization)
  const prevFiltersRef = useRef<HotelFilters>({});

  // Sync with initialData when it changes (e.g., different message selected)
  useEffect(() => {
    if (initialData && initialData.hotels?.length > 0) {
      setAllHotels(initialData.hotels);
      setPagination(initialData.pagination);
      setSearchId(initialData.searchId);
      setInitialLoadComplete(true);
      // Reset filter tracking when loading new data
      prevFiltersRef.current = {};
    }
  }, [initialData]);

  // Reset filter tracking when dialog opens/closes
  useEffect(() => {
    if (!open) {
      prevFiltersRef.current = {};
      // Reset initial load flag when dialog closes
      setInitialLoadComplete(false);
    } else {
      // Reset tracking when dialog opens
      prevFiltersRef.current = {};
    }
  }, [open]);

  // Fetch hotels only once when we first open the dialog and don't have data
  useEffect(() => {
    // Only fetch if:
    // 1. Dialog is open
    // 2. We haven't completed the initial load yet
    // This prevents re-fetching when filters return empty results
    if (!open || initialLoadComplete) return;

    let isMounted = true;
    setLoading(true);

    // Only send backend-supported fields
    const searchRequest = {
      destination: metadata.destination,
      check_in: metadata.check_in,
      check_out: metadata.check_out,
      hotel_name: metadata.hotel_name,
      guests: metadata.guests,
    };

    hotelsSearch(searchRequest)
      .then(result => {
        if (isMounted) {
          setAllHotels(result.hotels);
          setPagination(result.pagination);
          setSearchId(result.searchId);
          setInitialLoadComplete(true);
        }
      })
      .catch(error => {
        console.error('Failed to fetch hotels:', error);
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [open, initialLoadComplete, metadata]);

  // Fetch available filters when searchId is available
  useEffect(() => {
    if (!searchId || !open) return;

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
  }, [searchId, open]);

  // Apply filters with debouncing
  useEffect(() => {
    if (!searchId || !open) return;

    // Check if filters actually changed
    const filtersChanged = JSON.stringify(filters) !== JSON.stringify(prevFiltersRef.current);

    if (!filtersChanged) {
      return;
    }

    const hasActiveFilters = Object.keys(filters).length > 0;

    // Skip if this is just initialization (going from empty to empty)
    const wasEmpty = Object.keys(prevFiltersRef.current).length === 0;
    if (!hasActiveFilters && wasEmpty) {
      prevFiltersRef.current = filters;
      return;
    }

    // Clear any existing timeout
    if (filterDebounceRef.current) {
      clearTimeout(filterDebounceRef.current);
    }

    // Debounce filter changes (300ms for most filters, immediate for checkboxes)
    const shouldDebounce = filters.minPrice || filters.maxPrice;
    const debounceTime = shouldDebounce ? 300 : 0;

    filterDebounceRef.current = setTimeout(async () => {
      setApplyingFilters(true);

      try {
        const result = await getSearchPage(searchId, 1, 20, filters);
        setAllHotels(result.hotels);
        setPagination(result.pagination);

        // Update previous filters
        prevFiltersRef.current = filters;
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
  }, [filters, searchId, open]);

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

  const openDialog = useCallback(() => {
    if (!chatId) return;
    navigate(`/chats/${chatId}/${id}/hotels`);
  }, [chatId, id, navigate]);

  const closeDialog = useCallback(() => {
    if (!chatId) return;
    navigate(`/chats/${chatId}`);
  }, [chatId, navigate]);

  const goBackFromDetail = useCallback(() => {
    if (!chatId) return;
    navigate(`/chats/${chatId}/${id}/hotels`);
  }, [chatId, id, navigate]);

  const goBackFromPayment = useCallback(() => {
    if (!chatId || !hotelId) return;
    navigate(`/chats/${chatId}/${id}/hotels/${hotelId}`);
  }, [chatId, id, hotelId, navigate]);

  const navigateToHotelDetail = useCallback(
    (selectedHotelId: string) => {
      if (!chatId) return;
      navigate(`/chats/${chatId}/${id}/hotels/${selectedHotelId}`);
    },
    [chatId, id, navigate],
  );

  const navigateToPayment = useCallback(
    (rateHash?: string) => {
      if (!chatId || !hotelId) return;
      const params = rateHash ? `?rateHash=${encodeURIComponent(rateHash)}` : '';
      navigate(`/chats/${chatId}/${id}/hotels/${hotelId}/payment${params}`);
    },
    [chatId, id, hotelId, navigate],
  );

  const hasMore = pagination ? pagination.page < pagination.totalPages : false;

  return {
    open,
    loading,
    allHotels,
    pagination,
    selectedHotel,
    openDialog,
    closeDialog,
    goBackFromDetail,
    goBackFromPayment,
    navigateToHotelDetail,
    navigateToPayment,
    setSelectedHotel,
    loadMoreHotels,
    loadingMore,
    hasMore,
    isPaymentPage,
    // Filter-related
    filters,
    updateFilter,
    removeFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
    availableFilters,
    loadingFilters,
    applyingFilters,
  };
}
