import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
 * - Navigation between hotel list, detail, and payment views
 * - Preserving the last viewed hotel when reopening
 */
export function useHotelsDialog({ chatId, messageId, id, metadata, initialData }: UseHotelsDialogParams) {
  const open = useMemo(() => messageId === id, [messageId, id]);
  const navigate = useNavigate();
  const { hotelId } = useParams<{ hotelId?: string }>();

  const [allHotels, setAllHotels] = useState<HotelDto[]>(initialData?.hotels || []);
  const [pagination, setPagination] = useState(initialData?.pagination);
  const [searchId, setSearchId] = useState<string>(initialData?.searchId || '');
  const [selectedHotel, setSelectedHotel] = useState<getHotelDetailsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const lastOpenedHotelRef = useRef<string | undefined>(undefined);
  const prevHotelIdRef = useRef<string | undefined>(hotelId);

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

  // Detect when hotelId changes from defined to undefined (navigating back)
  useEffect(() => {
    if (prevHotelIdRef.current && !hotelId && messageId) {
      lastOpenedHotelRef.current = undefined;
    }
    prevHotelIdRef.current = hotelId;
  }, [hotelId, messageId]);

  const openDialog = useCallback(() => {
    if (!chatId) return;

    const previousHotel = lastOpenedHotelRef.current;
    navigate(`/chats/${chatId}/${id}`);

    if (previousHotel) {
      navigate(`/chats/${chatId}/${id}/${previousHotel}`, { replace: false });
    }
  }, [chatId, id, navigate]);

  const closeDialog = useCallback(() => {
    if (!chatId) return;

    // Store the hotelId if closing from a detail view
    if (hotelId) {
      lastOpenedHotelRef.current = hotelId;
    }
    navigate(`/chats/${chatId}`);
  }, [chatId, hotelId, navigate]);

  const goBackFromDetail = useCallback(() => {
    lastOpenedHotelRef.current = undefined;
    navigate(-1);
  }, [navigate]);

  const goBackFromPayment = useCallback(() => {
    navigate(-1);
  }, [navigate]);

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
    setSelectedHotel,
    loadMoreHotels,
    loadingMore,
    hasMore,
  };
}
