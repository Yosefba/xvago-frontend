// src/components/Bookings/BookingsList.tsx
import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Grid,
  CircularProgress,
  Alert,
  Paper,
  Skeleton,
  useTheme,
  useMediaQuery,
  Button,
} from '@mui/material';
import { CalendarMonth, Hotel, History, ViewList, BookmarkBorder } from '@mui/icons-material';
import { useBookings } from '../../hooks/useBookings';
import { BookingCard } from './BookingCard';
import { Pagination } from './Pagination';
import { BookingsSearch } from './BookingsSearch';
import { useNavigate } from 'react-router-dom';

type FilterType = 'all' | 'upcoming' | 'current' | 'past';

interface TabConfig {
  value: FilterType;
  label: string;
  icon: React.ReactElement;
}

const TABS: TabConfig[] = [
  { value: 'upcoming', label: 'Upcoming', icon: <CalendarMonth /> },
  { value: 'current', label: 'Current', icon: <Hotel /> },
  { value: 'past', label: 'Past', icon: <History /> },
  { value: 'all', label: 'All', icon: <ViewList /> },
];

export function BookingsList() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterType>('upcoming');
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const { bookings, pagination, summary, loading, error, refetch } = useBookings(filter, page, searchQuery);

  const handleFilterChange = useCallback((_event: React.SyntheticEvent, newValue: FilterType) => {
    setFilter(newValue);
    setPage(1);
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(1);
  }, []);

  const getCount = (filterType: FilterType): number => {
    if (!summary) return 0;
    switch (filterType) {
      case 'upcoming': return summary.upcoming;
      case 'current': return summary.current;
      case 'past': return summary.past;
      case 'all': return summary.total;
      default: return 0;
    }
  };

  // Loading skeleton
  if (loading && bookings.length === 0) {
    return (
      <Box>
        <Box sx={{ mb: 4 }}>
          <Skeleton variant="text" width={200} height={56} sx={{ mb: 3 }} />
          <Skeleton variant="rectangular" width="100%" height={56} sx={{ borderRadius: 1 }} />
        </Box>
        <Skeleton variant="rectangular" width="100%" height={48} sx={{ mb: 3, borderRadius: 1 }} />
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={i}>
              <Skeleton variant="rectangular" width="100%" height={400} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <Alert
          severity="error"
          sx={{
            maxWidth: 600,
            boxShadow: theme.shadows[2],
          }}
        >
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            Error loading bookings
          </Typography>
          <Typography variant="body2">{error}</Typography>
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          fontWeight={700}
          sx={{
            mb: 3,
            fontSize: { xs: '1.75rem', sm: '2.125rem', md: '2.5rem' },
            color: 'text.primary',
          }}
        >
          My Bookings
        </Typography>
        <BookingsSearch onSearch={handleSearch} />
      </Box>

      {/* Filter Tabs */}
      <Paper
        elevation={0}
        sx={{
          mb: 4,
          borderRadius: 2,
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
        }}
      >
        <Tabs
          value={filter}
          onChange={handleFilterChange}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons={isMobile ? 'auto' : false}
          allowScrollButtonsMobile
          sx={{
            '& .MuiTabs-indicator': {
              height: 3,
              borderRadius: '3px 3px 0 0',
            },
          }}
        >
          {TABS.map((tab) => (
            <Tab
              key={tab.value}
              value={tab.value}
              icon={tab.icon}
              iconPosition="start"
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {tab.label}
                  <Box
                    component="span"
                    sx={{
                      px: 1,
                      py: 0.25,
                      borderRadius: 1,
                      bgcolor: filter === tab.value ? 'primary.main' : 'action.hover',
                      color: filter === tab.value ? 'primary.contrastText' : 'text.secondary',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      minWidth: 24,
                      display: 'inline-block',
                      textAlign: 'center',
                    }}
                  >
                    {getCount(tab.value)}
                  </Box>
                </Box>
              }
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                minHeight: { xs: 64, md: 72 },
                fontSize: { xs: '0.875rem', md: '1rem' },
              }}
            />
          ))}
        </Tabs>
      </Paper>

      {/* Bookings Grid */}
      {bookings.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            textAlign: 'center',
            py: 8,
            px: 3,
            bgcolor: 'background.paper',
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mb: 3,
            }}
          >
            <BookmarkBorder
              sx={{
                fontSize: '5rem',
                color: 'text.disabled',
              }}
            />
          </Box>
          <Typography variant="h5" fontWeight={600} gutterBottom color="text.primary">
            No bookings found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {searchQuery
              ? 'Try adjusting your search terms or filters.'
              : 'Your bookings will appear here once you make a reservation.'}
          </Typography>
          {!searchQuery && (
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/')}
              sx={{
                textTransform: 'none',
                px: 4,
                py: 1.5,
                fontWeight: 600,
              }}
            >
              Start Planning Your Trip
            </Button>
          )}
        </Paper>
      ) : (
        <>
          <Grid container spacing={3}>
            {bookings.map((booking) => (
              <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={booking.bookingReference}>
                <BookingCard booking={booking} onUpdate={refetch} />
              </Grid>
            ))}
          </Grid>

          {/* Loading overlay for pagination */}
          {loading && bookings.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                py: 3,
              }}
            >
              <CircularProgress size={32} />
            </Box>
          )}
        </>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <Box sx={{ mt: 4 }}>
          <Pagination
            current={pagination.page}
            total={pagination.totalPages}
            onChange={setPage}
          />
        </Box>
      )}
    </Box>
  );
}
