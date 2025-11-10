// src/components/Bookings/BookingsList.tsx
import { useState, useCallback } from 'react';
import { Box, Typography, Alert, Skeleton, Button, Stack } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useBookings } from '../../hooks/useBookings';
import { BookingCard } from './BookingCard';
import { Pagination } from './Pagination';
import { BookingsSearch } from './BookingsSearch';
import { Hotel as HotelIcon } from '@mui/icons-material';

type FilterType = 'all' | 'upcoming' | 'past';

const TABS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All Bookings' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Completed' },
];

export function BookingsList() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterType>('all');
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const { bookings, pagination, summary, loading, error, refetch } = useBookings(
    filter === 'past' ? 'past' : filter === 'upcoming' ? 'upcoming' : 'all',
    page,
    searchQuery,
  );

  const handleFilterChange = useCallback((newValue: FilterType) => {
    setFilter(newValue);
    setPage(1);
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(1);
  }, []);

  // Loading skeleton
  if (loading && bookings.length === 0) {
    return (
      <Box>
        <Skeleton variant="rectangular" width="100%" height={50} sx={{ mb: 3, borderRadius: 2 }} />
        <Skeleton variant="rectangular" width="100%" height={56} sx={{ mb: 3, borderRadius: 3 }} />
        <Stack spacing={2}>
          {[1, 2, 3].map(i => (
            <Skeleton key={i} variant="rectangular" width="100%" height={200} sx={{ borderRadius: 2 }} />
          ))}
        </Stack>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            Error loading bookings
          </Typography>
          <Typography variant="body2">{error}</Typography>
        </Alert>
      </motion.div>
    );
  }

  return (
    <Box>
      {/* Search */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
        <Box sx={{ mb: 3 }}>
          <BookingsSearch onSearch={handleSearch} />
        </Box>
      </motion.div>

      {/* Filter Tabs - Horizontal Scrollable on Mobile */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }}>
        <Box
          sx={{
            display: 'flex',
            gap: { xs: 1, sm: 2 },
            mb: 4,
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': {
              display: 'none',
            },
          }}
        >
          {TABS.map(tab => (
            <Button
              key={tab.value}
              onClick={() => handleFilterChange(tab.value)}
              sx={{
                px: { xs: 1, sm: 2 },
                py: 1,
                fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                bgcolor: filter === tab.value ? '#2563eb' : '#fff',
                color: filter === tab.value ? '#fff' : '#52525b',
                border: filter === tab.value ? 'none' : '1px solid #e4e4e7',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                whiteSpace: 'nowrap',
                minWidth: 'fit-content',
                '&:hover': {
                  bgcolor: filter === tab.value ? '#1d4ed8' : '#f4f4f5',
                },
              }}
            >
              {tab.label}
            </Button>
          ))}
        </Box>
      </motion.div>

      {/* Bookings List */}
      <AnimatePresence mode="wait">
        {bookings.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Box
              sx={{
                textAlign: 'center',
                py: { xs: 8, md: 12 },
                px: 3,
                bgcolor: '#fff',
                borderRadius: 3,
                border: '1px solid #e4e4e7',
              }}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  duration: 0.4,
                  delay: 0.1,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    p: 3,
                    borderRadius: '50%',
                    bgcolor: '#f4f4f5',
                    mb: 3,
                  }}
                >
                  <HotelIcon sx={{ fontSize: '2.5rem', color: '#a1a1aa' }} />
                </Box>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ color: '#18181b', mb: 1 }}>
                  {searchQuery ? 'No bookings found' : 'No bookings yet'}
                </Typography>
                <Typography variant="body2" sx={{ color: '#71717a', mb: 4, maxWidth: 400, mx: 'auto' }}>
                  {searchQuery
                    ? "Try adjusting your search terms or filters to find what you're looking for."
                    : 'Your hotel reservations will appear here once you complete a booking.'}
                </Typography>
                {!searchQuery && (
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate('/')}
                    disableElevation
                    sx={{
                      textTransform: 'none',
                      px: 4,
                      py: 1.25,
                      fontWeight: 600,
                      fontSize: '0.9375rem',
                      borderRadius: 2,
                      bgcolor: '#2563eb',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: '#1d4ed8',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                      },
                      '&:active': {
                        transform: 'translateY(0)',
                      },
                    }}
                  >
                    Explore Hotels
                  </Button>
                )}
              </motion.div>
            </Box>
          </motion.div>
        ) : (
          <motion.div
            key={`bookings-${filter}-${page}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Stack spacing={2}>
              {bookings.map((booking, index) => (
                <motion.div
                  key={booking.bookingReference}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.05,
                    ease: [0.34, 1.56, 0.64, 1],
                  }}
                >
                  <BookingCard booking={booking} onUpdate={refetch} />
                </motion.div>
              ))}
            </Stack>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
          <Box sx={{ mt: 4 }}>
            <Pagination current={pagination.page} total={pagination.totalPages} onChange={setPage} />
          </Box>
        </motion.div>
      )}
    </Box>
  );
}
