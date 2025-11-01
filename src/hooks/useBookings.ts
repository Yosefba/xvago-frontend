// src/hooks/useBookings.ts
import { useState, useEffect } from 'react';
import { getUserBookings, Booking, BookingsSummary, Pagination } from '../api/bookings';

export function useBookings(filter: 'all' | 'upcoming' | 'current' | 'past' = 'all', page = 1, search = '') {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [summary, setSummary] = useState<BookingsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBookings() {
      try {
        setLoading(true);
        setError(null);
        const data = await getUserBookings({ filter, page, pageSize: 10, search });
        setBookings(data.bookings);
        setPagination(data.pagination);
        setSummary(data.summary);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, [filter, page, search]);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUserBookings({ filter, page, pageSize: 10, search });
      setBookings(data.bookings);
      setPagination(data.pagination);
      setSummary(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  return { bookings, pagination, summary, loading, error, refetch };
}
