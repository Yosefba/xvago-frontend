import { useState, useEffect, useCallback } from 'react';
import { HotelDto } from '../../../types/searchResultDto';

interface UseHotelSearchResult {
  hotels: HotelDto[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  retry: () => void;
  totalCount: number;
}

const PAGE_SIZE = 20;

export function useHotelSearch(location: string): UseHotelSearchResult {
  const [hotels, setHotels] = useState<HotelDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  const fetchHotels = useCallback(
    async (pageNum: number, isRetry = false) => {
      if (!hasMore && !isRetry) return;

      setIsLoading(true);
      setError(null);

      try {
        // const start = pageNum * PAGE_SIZE;
        // const end = start + PAGE_SIZE - 1;
        // const { data, error: fetchError, count } = await supabase
        //   .from('hotels')
        //   .select('*', { count: 'exact' })
        //   .order('review_score', { ascending: false })
        //   .range(start, end);
        // if (fetchError) throw fetchError;
        // if (count !== null) {
        //   setTotalCount(count);
        // }
        // if (data) {
        //   if (pageNum === 0) {
        //     setHotels(data);
        //   } else {
        //     setHotels((prev) => [...prev, ...data]);
        //   }
        //   setHasMore(data.length === PAGE_SIZE && (count === null || start + data.length < count));
        // }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load hotels';
        setError(errorMessage);
        console.error('Error fetching hotels:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [hasMore],
  );

  useEffect(() => {
    setHotels([]);
    setPage(0);
    setHasMore(true);
    setError(null);
    fetchHotels(0);
  }, [location]);

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchHotels(nextPage);
    }
  }, [page, isLoading, hasMore, fetchHotels]);

  const retry = useCallback(() => {
    setRetryCount(prev => prev + 1);
    fetchHotels(page, true);
  }, [page, fetchHotels]);

  return {
    hotels,
    isLoading,
    error,
    hasMore,
    loadMore,
    retry,
    totalCount,
  };
}
