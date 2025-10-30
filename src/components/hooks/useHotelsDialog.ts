import { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { hotelsSearch, getSearchPage } from '../../api/hotelApi';
import { getHotelDetailsResponse } from '../../types/responses';
import { SearchResultDto, HotelDto } from '../../types/searchResultDto';

interface SearchMetadata {
  text: string;
  destination: string;
  check_in: string;
  check_out: string;
  guests: any;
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

  // Sync with initialData when it changes (e.g., different message selected)
  useEffect(() => {
    if (initialData && initialData.hotels?.length > 0) {
      setAllHotels(initialData.hotels);
      setPagination(initialData.pagination);
      setSearchId(initialData.searchId);
    }
  }, [initialData]);

  // Fetch hotels only once when we first open the dialog and don't have data
  useEffect(() => {
    if (!open || allHotels.length > 0) return;

    let isMounted = true;
    setLoading(true);

    hotelsSearch(metadata)
      .then((result) => {
        if (isMounted) {
          setAllHotels(result.hotels);
          setPagination(result.pagination);
          setSearchId(result.searchId);
        }
      })
      .catch((error) => {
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
  }, [open, allHotels.length, metadata]);

  // Load more hotels for infinite scroll
  const loadMoreHotels = useCallback(async () => {
    if (!searchId || !pagination || loadingMore) return;
    if (pagination.page >= pagination.totalPages) return;

    setLoadingMore(true);

    try {
      const nextPage = pagination.page + 1;
      const result = await getSearchPage(searchId, nextPage);

      setAllHotels((prev) => [...prev, ...result.hotels]);
      setPagination(result.pagination);
    } catch (error) {
      console.error('Failed to load more hotels:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [searchId, pagination, loadingMore]);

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

  const navigateToPayment = useCallback((rateHash?: string) => {
    if (!chatId || !hotelId) return;
    const params = rateHash ? `?rateHash=${encodeURIComponent(rateHash)}` : '';
    navigate(`/chats/${chatId}/${id}/hotels/${hotelId}/payment${params}`);
  }, [chatId, id, hotelId, navigate]);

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
  };
}
