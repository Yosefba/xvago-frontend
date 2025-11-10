// src/hooks/useBookings.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { getUserBookings, Booking, BookingsSummary, Pagination } from '../api/bookings';

interface CacheEntry {
  bookings: Booking[];
  pagination: Pagination | null;
  summary: BookingsSummary | null;
  timestamp: number;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useBookings(filter: 'all' | 'upcoming' | 'current' | 'past' = 'all', page = 1, search = '') {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [summary, setSummary] = useState<BookingsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cache to store data per filter/page/search combination
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());

  const getCacheKey = useCallback((f: string, p: number, s: string) => {
    return `${f}-${p}-${s}`;
  }, []);

  useEffect(() => {
    async function fetchBookings() {
      const cacheKey = getCacheKey(filter, page, search);
      const cached = cacheRef.current.get(cacheKey);

      // Check if we have valid cached data
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        setBookings(cached.bookings);
        setPagination(cached.pagination);
        setSummary(cached.summary);
        setLoading(false);
        setError(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await getUserBookings({ filter, page, pageSize: 10, search });

        // Update state
        setBookings(data.bookings);
        setPagination(data.pagination);
        setSummary(data.summary);

        // Cache the data
        cacheRef.current.set(cacheKey, {
          bookings: data.bookings,
          pagination: data.pagination,
          summary: data.summary,
          timestamp: Date.now(),
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, [filter, page, search, getCacheKey]);

  const refetch = useCallback(async () => {
    const cacheKey = getCacheKey(filter, page, search);

    // Clear cache for this key to force fresh data
    cacheRef.current.delete(cacheKey);

    try {
      setLoading(true);
      setError(null);
      const data = await getUserBookings({ filter, page, pageSize: 10, search });

      setBookings(data.bookings);
      setPagination(data.pagination);
      setSummary(data.summary);

      // Update cache
      cacheRef.current.set(cacheKey, {
        bookings: data.bookings,
        pagination: data.pagination,
        summary: data.summary,
        timestamp: Date.now(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  }, [filter, page, search, getCacheKey]);

  const clearCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  return { bookings, pagination, summary, loading, error, refetch, clearCache };
}
