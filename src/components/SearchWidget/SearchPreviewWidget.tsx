import React from 'react';
import { Box, Paper, Typography, useTheme, useMediaQuery, alpha, Stack, Container, Divider, Button } from '@mui/material';
import { Search, CalendarToday, People, Close } from '@mui/icons-material';
import { useSearch } from '../../context/SearchContext';
import { AdaptiveDatePicker, AdaptiveOccupancyPicker, HotelSearchBox, MobileDatePickerDrawer } from '../HotelSearchBox';

interface SearchPreviewWidgetProps {}

export const SearchPreviewWidget: React.FC<SearchPreviewWidgetProps> = ({}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { dateRange, occupancy, selectedDestination, performSearch } = useSearch();

  // Format date for display
  const formatDate = (date: Date | null): string => {
    if (!date) return 'Select';
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
    });
  };

  // Format date range for display
  const formatDateRange = (): string => {
    if (!dateRange.checkIn || !dateRange.checkOut) return 'Select dates';
    return `${formatDate(dateRange.checkIn)} - ${formatDate(dateRange.checkOut)}`;
  };

  // Calculate total guests
  const getTotalGuests = (): number => {
    return occupancy.reduce((sum, room) => sum + room.adults + room.children.length, 0);
  };

  // Format occupancy for display
  const formatOccupancy = (): string => {
    const totalGuests = getTotalGuests();
    const roomCount = occupancy.length;
    return `${totalGuests} Guest${totalGuests !== 1 ? 's' : ''}, ${roomCount} Room${roomCount !== 1 ? 's' : ''}`;
  };

  // Get display text for selected destination
  const getDestinationText = (): string => {
    if (!selectedDestination) return '';
    return selectedDestination.name;
  };

  // Handle search button click
  const handleSearch = () => {
    if (selectedDestination) {
      performSearch();
    }
  };

  // Compact mobile view
  return (
    <Container
      sx={{
        maxWidth: { xs: 'md', sm: 'lg' },
        display: 'flex',
        pb: 4,
        gap: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          flexGrow: 1,
          display: 'flex',
          position: 'relative',
          alignItems: 'center',
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          borderRadius: 4,
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
          }}
        >
          {/* Destination */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-end',
              flex: 1,
              minWidth: 0,
              cursor: 'pointer',
            }}
          >
            <HotelSearchBox />
          </Box>
          <Divider orientation={isMobile ? 'horizontal' : 'vertical'} color="divider" flexItem={!isMobile} />

          {/* Date Range */}
          <AdaptiveDatePicker />
          <Divider orientation={isMobile ? 'horizontal' : 'vertical'} color="divider" flexItem={!isMobile} />

          {/* Occupancy - with Search button on mobile */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', md: 'column' },
              flex: { xs: 'auto', md: 1 },
              alignItems: 'stretch',
            }}
          >
            <Box sx={{ flex: { xs: 1, md: 'auto' } }}>
              <AdaptiveOccupancyPicker placeholder="Select guests" maxRooms={5} maxGuestsPerRoom={10} maxChildAge={17} />
            </Box>
            {isMobile && (
              <Button
                variant="contained"
                onClick={handleSearch}
                disabled={!selectedDestination}
                sx={{
                  m: 1,
                  fontWeight: 600,
                  minWidth: '35%',
                }}
              >
                Search
              </Button>
            )}
          </Box>

          {/* Search button for desktop */}
          {!isMobile && (
            <Button
              variant="contained"
              onClick={handleSearch}
              disabled={!selectedDestination}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                minWidth: 160,
                borderRadius: 0,
              }}
            >
              Search
            </Button>
          )}
        </Box>
      </Paper>
    </Container>
  );
};
