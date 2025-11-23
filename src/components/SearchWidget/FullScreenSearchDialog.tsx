import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, IconButton, Button, Divider, Dialog, Slide, InputBase, Paper } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { Search, MapPin, Calendar, Users, X } from 'lucide-react';
import { format } from 'date-fns';
import { useSearch } from '../../context/SearchContext';
import { useHotelSearch, SearchResults } from '../HotelSearchBox';
import { DatePickerContent } from '../HotelSearchBox/DatePickerContent';
import { OccupancyPickerContent } from '../HotelSearchBox/OccupancyPickerContent';

interface FullScreenSearchDialogProps {
  open: boolean;
  onClose: () => void;
  onSearch?: () => void;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

type SearchStep = 'destination' | 'dates' | 'occupancy';

export const FullScreenSearchDialog: React.FC<FullScreenSearchDialogProps> = ({ open, onClose, onSearch }) => {
  const { selectedDestination, dateRange, setDateRange, occupancy, setOccupancy, setSelectedDestination, performSearch } = useSearch();

  const [activeStep, setActiveStep] = useState<SearchStep>('destination');
  const destinationInputRef = React.useRef<HTMLInputElement>(null);

  // Hotel search functionality
  const { inputValue, setInputValue, options, loading, error, recentSearches, saveToRecentSearches, clearRecentSearches } =
    useHotelSearch();

  // Sync input value with selected destination
  useEffect(() => {
    if (selectedDestination) {
      setInputValue(selectedDestination.name);
    }
  }, [selectedDestination, setInputValue]);

  // Auto-focus destination input when dialog opens
  useEffect(() => {
    if (open && activeStep === 'destination') {
      setTimeout(() => {
        destinationInputRef.current?.focus();
      }, 100);
    }
  }, [open, activeStep]);

  // Handle option selection from search results
  const handleOptionClick = useCallback(
    (option: any) => {
      saveToRecentSearches(option);
      setSelectedDestination(option);
      setInputValue(option.name);
      // Move to next step
      setActiveStep('dates');
    },
    [setSelectedDestination, setInputValue, saveToRecentSearches],
  );

  // Handle date change
  const handleDatesChange = useCallback(
    (checkIn: Date | null, checkOut: Date | null) => {
      setDateRange({ checkIn, checkOut });
    },
    [setDateRange],
  );

  // Handle occupancy change
  const handleOccupancyChange = useCallback(
    (newOccupancy: typeof occupancy) => {
      setOccupancy(newOccupancy);
    },
    [setOccupancy],
  );

  const handleSearch = () => {
    if (selectedDestination && dateRange.checkIn && dateRange.checkOut) {
      performSearch();
      onSearch?.();
      onClose();
    }
  };

  const handleClose = () => {
    setActiveStep('destination');
    onClose();
  };

  const canSearch = selectedDestination && dateRange.checkIn && dateRange.checkOut;

  // Format date range for display
  const getDateRangeText = () => {
    if (!dateRange.checkIn || !dateRange.checkOut) {
      return 'Select dates';
    }
    return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d, yyyy')}`;
  };

  // Format occupancy for display
  const getOccupancyText = () => {
    const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0);
    const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0);
    const totalGuests = totalAdults + totalChildren;

    const roomText = occupancy.length === 1 ? 'room' : 'rooms';
    const guestText = totalGuests === 1 ? 'guest' : 'guests';
    return `${occupancy.length} ${roomText}, ${totalGuests} ${guestText}`;
  };

  return (
    <Dialog fullScreen open={open} onClose={handleClose} TransitionComponent={Transition}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          backgroundColor: 'background.default',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 1100,
            backgroundColor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontSize: '1.25rem',
                fontWeight: 600,
              }}
            >
              Search Hotels
            </Typography>
            <IconButton
              edge="end"
              onClick={handleClose}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'text.primary',
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <X />
            </IconButton>
          </Box>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', pb: 2 }}>
          {/* Destination Section */}
          <Box sx={{ px: 2, pt: 3, pb: 2 }}>
            <Typography
              variant="caption"
              sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'block',
                mb: 1,
              }}
            >
              Where to?
            </Typography>
            <Paper
              onClick={() => {
                setActiveStep('destination');
                setTimeout(() => destinationInputRef.current?.focus(), 100);
              }}
              elevation={0}
              sx={{
                p: 1.5,
                border: '1px solid',
                borderColor: activeStep === 'destination' ? 'primary.main' : 'divider',
                borderRadius: 3,
                cursor: 'text',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <MapPin size={20} color={activeStep === 'destination' ? '#2563eb' : '#9ca3af'} />
                <InputBase
                  inputRef={destinationInputRef}
                  placeholder="Search destinations..."
                  value={inputValue}
                  onChange={e => {
                    const newValue = e.target.value;
                    setInputValue(newValue);
                    if (selectedDestination && newValue !== selectedDestination.name) {
                      setSelectedDestination(null);
                    }
                    setActiveStep('destination');
                  }}
                  onFocus={() => setActiveStep('destination')}
                  sx={{
                    flex: 1,
                    fontSize: '1rem',
                    fontWeight: 500,
                    color: 'text.primary',
                    '& input': {
                      padding: 0,
                    },
                    '& input::placeholder': {
                      color: 'text.secondary',
                      opacity: 0.7,
                    },
                  }}
                />
              </Box>
            </Paper>

            {/* Search Results */}
            {activeStep === 'destination' && (
              <Box sx={{ mt: 2 }}>
                <SearchResults
                  inputValue={inputValue}
                  options={options}
                  recentSearches={recentSearches}
                  loading={loading}
                  error={error}
                  onOptionClick={handleOptionClick}
                  onClearRecentSearches={clearRecentSearches}
                  showSectionHeaders={true}
                />
              </Box>
            )}
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Dates Section */}
          <Box sx={{ px: 2, pb: 2 }}>
            <Typography
              variant="caption"
              sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'block',
                mb: 1,
              }}
            >
              When?
            </Typography>
            <Paper
              onClick={() => setActiveStep('dates')}
              elevation={0}
              sx={{
                p: 1.5,
                border: '1px solid',
                borderColor: activeStep === 'dates' ? 'primary.main' : 'divider',
                borderRadius: 3,
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Calendar size={20} color={activeStep === 'dates' ? '#2563eb' : '#9ca3af'} />
                <Typography
                  variant="body1"
                  sx={{
                    fontSize: '1rem',
                    fontWeight: 500,
                    color: dateRange.checkIn ? 'text.primary' : 'text.secondary',
                  }}
                >
                  {getDateRangeText()}
                </Typography>
              </Box>
            </Paper>

            {/* Date Picker */}
            {activeStep === 'dates' && (
              <Box sx={{ mt: 2 }}>
                <DatePickerContent
                  checkIn={dateRange.checkIn}
                  checkOut={dateRange.checkOut}
                  onDatesChange={handleDatesChange}
                  showTabs={true}
                  enableTouchGestures={true}
                  compact={true}
                />
                {dateRange.checkIn && dateRange.checkOut && (
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => setActiveStep('occupancy')}
                    sx={{
                      mt: 2,
                      py: 1.25,
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                    }}
                  >
                    Continue to Guests
                  </Button>
                )}
              </Box>
            )}
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Occupancy Section */}
          <Box sx={{ px: 2, pb: 2 }}>
            <Typography
              variant="caption"
              sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'block',
                mb: 1,
              }}
            >
              Who?
            </Typography>
            <Paper
              onClick={() => setActiveStep('occupancy')}
              elevation={0}
              sx={{
                p: 1.5,
                border: '1px solid',
                borderColor: activeStep === 'occupancy' ? 'primary.main' : 'divider',
                borderRadius: 3,
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Users size={20} color={activeStep === 'occupancy' ? '#2563eb' : '#9ca3af'} />
                <Typography
                  variant="body1"
                  sx={{
                    fontSize: '1rem',
                    fontWeight: 500,
                    color: 'text.primary',
                  }}
                >
                  {getOccupancyText()}
                </Typography>
              </Box>
            </Paper>

            {/* Occupancy Picker */}
            {activeStep === 'occupancy' && (
              <Box sx={{ mt: 2 }}>
                <OccupancyPickerContent
                  occupancy={occupancy}
                  onOccupancyChange={handleOccupancyChange}
                  maxRooms={5}
                  maxGuestsPerRoom={10}
                  maxChildAge={17}
                  variant="mobile"
                />
              </Box>
            )}
          </Box>
        </Box>

        {/* Footer with Search Button */}
        <Box
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: 1100,
            p: 2,
            pt: 1.5,
            borderTop: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={!canSearch}
            onClick={handleSearch}
            startIcon={<Search size={20} />}
            sx={{
              py: 1.75,
              borderRadius: 3,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '1rem',
              boxShadow: 'none',
              '&:hover': {
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
              },
              '&.Mui-disabled': {
                backgroundColor: 'rgba(0, 0, 0, 0.12)',
                color: 'rgba(0, 0, 0, 0.26)',
              },
            }}
          >
            Search Hotels
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
};
