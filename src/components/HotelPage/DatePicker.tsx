import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, Popover, Typography, IconButton, Stack, Paper, Chip } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday, TrendingFlat, History } from '@mui/icons-material';
import { useSearch } from '../../context/SearchContext';

interface OTADatePickerProps {
  compact?: boolean;
  desktop?: boolean;
}

interface RecentSearch {
  checkIn: string;
  checkOut: string;
  timestamp: number;
}

const RECENT_SEARCHES_KEY = 'ota_recent_searches';
const MAX_RECENT = 3;

const OTADatePicker: React.FC<OTADatePickerProps> = ({ compact = false, desktop = false }) => {
  const { dateRange, setDateRange } = useSearch();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingCheckOut, setSelectingCheckOut] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);

  // Touch gesture state
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const calendarRef = useRef<HTMLDivElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectingCheckOut(false);
  };

  const open = Boolean(anchorEl);

  // Load recent searches on mount
  useEffect(() => {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse recent searches');
      }
    }
  }, []);

  // Save to recent searches when both dates are selected
  useEffect(() => {
    if (dateRange.checkIn && dateRange.checkOut) {
      const newSearch: RecentSearch = {
        checkIn: dateRange.checkIn.toISOString(),
        checkOut: dateRange.checkOut.toISOString(),
        timestamp: Date.now(),
      };

      setRecentSearches(prev => {
        // Remove duplicates and limit to MAX_RECENT
        const filtered = prev.filter(s => !(s.checkIn === newSearch.checkIn && s.checkOut === newSearch.checkOut));
        const updated = [newSearch, ...filtered].slice(0, MAX_RECENT);
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
        return updated;
      });
    }
  }, [dateRange.checkIn, dateRange.checkOut]);

  // Touch gesture handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;

    // Only trigger swipe if there was significant horizontal movement
    // This prevents interfering with button taps
    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        changeMonth(1); // Swipe left = next month
      } else {
        changeMonth(-1); // Swipe right = previous month
      }
    }

    // Reset values
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  const getDaysInMonth = (date: Date): Date[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: Date[] = [];

    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(new Date(0));
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const handleDateClick = (date: Date) => {
    if (date.getTime() === 0 || isPastDate(date)) return;

    if (!dateRange.checkIn || selectingCheckOut) {
      if (!dateRange.checkIn) {
        setDateRange({ checkIn: date, checkOut: null });
        setSelectingCheckOut(true);
      } else {
        if (date > dateRange.checkIn) {
          setDateRange({ ...dateRange, checkOut: date });
          setSelectingCheckOut(false);
          setTimeout(handleClose, 250);
        } else {
          setDateRange({ checkIn: date, checkOut: null });
        }
      }
    } else {
      setDateRange({ checkIn: date, checkOut: null });
      setSelectingCheckOut(true);
    }
  };

  const isInRange = (date: Date): boolean => {
    if (!dateRange.checkIn || date.getTime() === 0) return false;
    const endDate = dateRange.checkOut || hoveredDate;
    if (!endDate) return false;
    return date > dateRange.checkIn && date < endDate;
  };

  const isSelected = (date: Date): boolean => {
    if (date.getTime() === 0) return false;
    return dateRange.checkIn?.toDateString() === date.toDateString() || dateRange.checkOut?.toDateString() === date.toDateString();
  };

  const isPastDate = (date: Date): boolean => {
    if (date.getTime() === 0) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isWeekend = (date: Date): boolean => {
    if (date.getTime() === 0) return false;
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const formatDate = (date: Date | null, long: boolean = false): string => {
    if (!date) return 'Select date';
    return date.toLocaleDateString(
      'en-US',
      long
        ? {
            weekday: 'short',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          }
        : {
            month: 'short',
            day: 'numeric',
          },
    );
  };

  const changeMonth = (offset: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
  };

  const calculateNights = (checkIn?: Date | null, checkOut?: Date | null): number | null => {
    const ci = checkIn || dateRange.checkIn;
    const co = checkOut || dateRange.checkOut;
    if (!ci || !co) return null;
    const diffTime = Math.abs(co.getTime() - ci.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getQuickSelectDates = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return [
      { label: 'This weekend', days: getNextWeekend() },
      { label: '3 nights', days: 3 },
      { label: '1 week', days: 7 },
      { label: '2 weeks', days: 14 },
    ];
  };

  const getNextWeekend = (): { start: Date; end: Date } => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentDay = today.getDay();
    const daysUntilFriday = (5 - currentDay + 7) % 7;
    const friday = new Date(today);
    friday.setDate(today.getDate() + daysUntilFriday);
    const sunday = new Date(friday);
    sunday.setDate(friday.getDate() + 2);
    return { start: friday, end: sunday };
  };

  const handleQuickSelect = (option: any) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (typeof option.days === 'number') {
      const checkOut = new Date(today);
      checkOut.setDate(today.getDate() + option.days);
      setDateRange({ checkIn: today, checkOut });
      setTimeout(handleClose, 250);
    } else {
      setDateRange({ checkIn: option.days.start, checkOut: option.days.end });
      setTimeout(handleClose, 250);
    }
  };

  const handleRecentSearchClick = (search: RecentSearch) => {
    setDateRange({
      checkIn: new Date(search.checkIn),
      checkOut: new Date(search.checkOut),
    });
    setTimeout(handleClose, 250);
  };

  const renderCalendar = (monthOffset: number = 0) => {
    const displayMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + monthOffset, 1);
    const days = getDaysInMonth(displayMonth);
    const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    return (
      <Box sx={{ flex: 1 }}>
        {desktop && (
          <Typography variant="subtitle2" fontWeight={600} fontSize="0.938rem" color="text.primary" sx={{ mb: 2, textAlign: 'center' }}>
            {displayMonth.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </Typography>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: desktop ? 0.5 : compact ? 0.25 : 0.5,
            mb: 1.5,
          }}
        >
          {weekDays.map(day => (
            <Typography
              key={day}
              variant="caption"
              color="text.secondary"
              align="center"
              sx={{
                py: 0.5,
                fontSize: desktop ? '0.75rem' : compact ? '0.656rem' : '0.688rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
                opacity: 0.6,
              }}
            >
              {day}
            </Typography>
          ))}
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: desktop ? 0.5 : compact ? 0.25 : 0.5,
          }}
        >
          {days.map((date, index) => {
            const isEmpty = date.getTime() === 0;
            const selected = isSelected(date);
            const inRange = isInRange(date);
            const isCheckIn = dateRange.checkIn?.toDateString() === date.toDateString();
            const isCheckOut = dateRange.checkOut?.toDateString() === date.toDateString();
            const isPast = isPastDate(date);
            const isToday = !isEmpty && date.toDateString() === new Date().toDateString();
            const weekend = isWeekend(date);

            return (
              <Button
                key={index}
                onClick={() => handleDateClick(date)}
                onMouseEnter={() => setHoveredDate(date)}
                onMouseLeave={() => setHoveredDate(null)}
                disabled={isEmpty || isPast}
                sx={{
                  minWidth: 0,
                  width: desktop ? 44 : compact ? 34 : 38,
                  height: desktop ? 44 : compact ? 34 : 38,
                  p: 0,
                  borderRadius: isCheckIn ? '8px 0 0 8px' : isCheckOut ? '0 8px 8px 0' : desktop ? 1.5 : 1,
                  backgroundColor: selected ? 'rgba(37, 99, 235, 1)' : inRange ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                  color: selected
                    ? '#ffffff'
                    : isPast
                    ? 'rgba(0, 0, 0, 0.2)'
                    : weekend && !selected && desktop
                    ? 'rgba(37, 99, 235, 0.7)'
                    : 'text.primary',
                  fontSize: compact ? '0.813rem' : '0.875rem',
                  fontWeight: selected || isToday ? 600 : weekend && desktop ? 500 : 400,
                  transition: 'all 0.15s ease-in-out',
                  border: isToday && !selected ? '1px solid rgba(37, 99, 235, 0.3)' : 'none',
                  '&:hover:not(.Mui-disabled)': {
                    backgroundColor: selected ? 'rgba(37, 99, 235, 0.9)' : inRange ? 'rgba(37, 99, 235, 0.12)' : 'rgba(0, 0, 0, 0.04)',
                    transform: selected ? 'none' : desktop ? 'scale(1.08)' : 'scale(1.05)',
                  },
                  '&.Mui-disabled': {
                    opacity: 0,
                  },
                }}
              >
                {isEmpty ? '' : date.getDate()}
              </Button>
            );
          })}
        </Box>
      </Box>
    );
  };

  if (desktop) {
    return (
      <Box>
        <Button
          onClick={handleClick}
          variant="outlined"
          startIcon={<CalendarToday sx={{ fontSize: 18 }} />}
          sx={{
            borderColor: 'rgba(0, 0, 0, 0.08)',
            color: 'text.primary',
            textTransform: 'none',
            px: 3,
            py: 1.5,
            borderRadius: 2,
            backgroundColor: 'background.paper',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              borderColor: 'rgba(0, 0, 0, 0.12)',
              backgroundColor: 'rgba(0, 0, 0, 0.02)',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
            },
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Box>
              <Typography variant="caption" color="text.secondary" display="block" fontSize="0.75rem" sx={{ mb: 0.25 }}>
                Check-in
              </Typography>
              <Typography variant="body1" fontWeight={600} fontSize="0.938rem">
                {formatDate(dateRange.checkIn)}
              </Typography>
              {dateRange.checkIn && (
                <Typography variant="caption" color="text.secondary" fontSize="0.688rem">
                  {dateRange.checkIn.toLocaleDateString('en-US', { weekday: 'short' })}
                </Typography>
              )}
            </Box>

            <TrendingFlat sx={{ color: 'text.secondary', fontSize: 20 }} />

            <Box>
              <Typography variant="caption" color="text.secondary" display="block" fontSize="0.75rem" sx={{ mb: 0.25 }}>
                Check-out
              </Typography>
              <Typography variant="body1" fontWeight={600} fontSize="0.938rem">
                {formatDate(dateRange.checkOut)}
              </Typography>
              {dateRange.checkOut && (
                <Typography variant="caption" color="text.secondary" fontSize="0.688rem">
                  {dateRange.checkOut.toLocaleDateString('en-US', { weekday: 'short' })}
                </Typography>
              )}
            </Box>

            {calculateNights() && (
              <Chip
                label={`${calculateNights()} ${calculateNights() === 1 ? 'night' : 'nights'}`}
                size="small"
                sx={{
                  backgroundColor: 'rgba(37, 99, 235, 0.1)',
                  color: 'primary.main',
                  fontWeight: 600,
                  fontSize: '0.813rem',
                }}
              />
            )}
          </Stack>
        </Button>

        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          slotProps={{
            paper: {
              elevation: 0,
              sx: {
                mt: 1.5,
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)',
              },
            },
          }}
        >
          <Paper elevation={0} sx={{ p: 3, width: 720, backgroundColor: 'background.paper' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
              <IconButton
                size="medium"
                onClick={() => changeMonth(-1)}
                sx={{
                  color: 'text.secondary',
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                }}
              >
                <ChevronLeft />
              </IconButton>

              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary" fontSize="0.813rem">
                  {selectingCheckOut ? 'Select check-out date' : 'Select your dates'}
                </Typography>
                {dateRange.checkIn && dateRange.checkOut && (
                  <Typography variant="caption" color="primary.main" fontSize="0.75rem" fontWeight={600}>
                    {formatDate(dateRange.checkIn, true)} → {formatDate(dateRange.checkOut, true)}
                  </Typography>
                )}
              </Box>

              <IconButton
                size="medium"
                onClick={() => changeMonth(1)}
                sx={{
                  color: 'text.secondary',
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                }}
              >
                <ChevronRight />
              </IconButton>
            </Stack>

            <Stack direction="row" spacing={3} mb={3}>
              {renderCalendar(0)}
              {renderCalendar(1)}
            </Stack>

            <Box sx={{ pt: 3, borderTop: '1px solid rgba(0, 0, 0, 0.06)' }}>
              <Stack direction="row" spacing={3}>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mb: 1.5, display: 'block', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    Quick select
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                    {getQuickSelectDates().map((option, index) => (
                      <Chip
                        key={index}
                        label={option.label}
                        onClick={() => handleQuickSelect(option)}
                        sx={{
                          backgroundColor: 'rgba(0, 0, 0, 0.03)',
                          fontSize: '0.813rem',
                          fontWeight: 500,
                          '&:hover': {
                            backgroundColor: 'rgba(37, 99, 235, 0.08)',
                            color: 'primary.main',
                          },
                        }}
                      />
                    ))}
                  </Stack>
                </Box>

                {recentSearches.length > 0 && (
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mb: 1.5, display: 'block', fontSize: '0.75rem', fontWeight: 600 }}
                    >
                      <History sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                      Recent searches
                    </Typography>
                    <Stack spacing={0.75}>
                      {recentSearches.map((search, index) => {
                        const ci = new Date(search.checkIn);
                        const co = new Date(search.checkOut);
                        const nights = calculateNights(ci, co);
                        return (
                          <Chip
                            key={index}
                            label={`${formatDate(ci)} - ${formatDate(co)} (${nights}n)`}
                            onClick={() => handleRecentSearchClick(search)}
                            size="small"
                            sx={{
                              backgroundColor: 'rgba(0, 0, 0, 0.03)',
                              fontSize: '0.75rem',
                              justifyContent: 'flex-start',
                              '&:hover': {
                                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                                color: 'primary.main',
                              },
                            }}
                          />
                        );
                      })}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Box>
          </Paper>
        </Popover>
      </Box>
    );
  }

  // Compact/Mobile view with swipe gestures
  return (
    <Box>
      <Button
        onClick={handleClick}
        variant="outlined"
        startIcon={compact ? undefined : <CalendarToday sx={{ fontSize: 16 }} />}
        sx={{
          borderColor: 'rgba(0, 0, 0, 0.08)',
          color: 'text.primary',
          textTransform: 'none',
          px: compact ? 1.5 : 2,
          py: compact ? 0.75 : 1.25,
          borderRadius: 1.5,
          backgroundColor: 'background.paper',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
          transition: 'all 0.2s ease-in-out',
          minWidth: compact ? 'auto' : undefined,
          '&:hover': {
            borderColor: 'rgba(0, 0, 0, 0.12)',
            backgroundColor: 'rgba(0, 0, 0, 0.02)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
          },
        }}
      >
        {compact ? (
          <Stack direction="row" spacing={0.5} alignItems="center">
            <CalendarToday sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="body2" fontSize="0.813rem" fontWeight={500}>
              {dateRange.checkIn && dateRange.checkOut
                ? `${formatDate(dateRange.checkIn)} - ${formatDate(dateRange.checkOut)}`
                : 'Select dates'}
            </Typography>
          </Stack>
        ) : (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box>
              <Typography variant="caption" color="text.secondary" display="block" fontSize="0.688rem" sx={{ mb: 0.25 }}>
                Check-in
              </Typography>
              <Typography variant="body2" fontWeight={500} fontSize="0.875rem">
                {formatDate(dateRange.checkIn)}
              </Typography>
            </Box>
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 1,
                backgroundColor: calculateNights() ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                minWidth: 40,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {calculateNights() ? (
                <>
                  <Typography variant="body2" fontWeight={600} fontSize="0.875rem" color="primary.main">
                    {calculateNights()}
                  </Typography>
                  <Typography variant="caption" fontSize="0.625rem" color="text.secondary" sx={{ lineHeight: 1 }}>
                    {calculateNights() === 1 ? 'night' : 'nights'}
                  </Typography>
                </>
              ) : (
                <Box sx={{ width: 1, height: 28, bgcolor: 'rgba(0, 0, 0, 0.06)' }} />
              )}
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block" fontSize="0.688rem" sx={{ mb: 0.25 }}>
                Check-out
              </Typography>
              <Typography variant="body2" fontWeight={500} fontSize="0.875rem">
                {formatDate(dateRange.checkOut)}
              </Typography>
            </Box>
          </Stack>
        )}
      </Button>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              mt: 1,
              borderRadius: 2,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04)',
            },
          },
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: compact ? 2 : 2.5,
            width: compact ? 280 : 320,
            backgroundColor: 'background.paper',
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
            <IconButton
              size="small"
              onClick={() => changeMonth(-1)}
              sx={{
                color: 'text.secondary',
                '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
              }}
            >
              <ChevronLeft fontSize="small" />
            </IconButton>
            <Typography variant="subtitle2" fontWeight={600} fontSize="0.875rem" color="text.primary">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Typography>
            <IconButton
              size="small"
              onClick={() => changeMonth(1)}
              sx={{
                color: 'text.secondary',
                '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
              }}
            >
              <ChevronRight fontSize="small" />
            </IconButton>
          </Stack>

          <Box
            ref={calendarRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            sx={{ touchAction: 'pan-y' }}
          >
            {renderCalendar()}
          </Box>

          {selectingCheckOut && dateRange.checkIn && (
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(0, 0, 0, 0.06)' }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: 'block',
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  opacity: 0.7,
                }}
              >
                Select check-out date
              </Typography>
            </Box>
          )}

          {recentSearches.length > 0 && (
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(0, 0, 0, 0.06)' }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 1, display: 'flex', alignItems: 'center', fontSize: '0.688rem', fontWeight: 600 }}
              >
                <History sx={{ fontSize: 12, mr: 0.5 }} />
                Recent
              </Typography>
              <Stack spacing={0.5}>
                {recentSearches.map((search, index) => {
                  const ci = new Date(search.checkIn);
                  const co = new Date(search.checkOut);
                  const nights = calculateNights(ci, co);
                  return (
                    <Chip
                      key={index}
                      label={`${formatDate(ci)} - ${formatDate(co)} (${nights}n)`}
                      onClick={() => handleRecentSearchClick(search)}
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(0, 0, 0, 0.03)',
                        fontSize: '0.688rem',
                        height: 24,
                        justifyContent: 'flex-start',
                        '&:hover': {
                          backgroundColor: 'rgba(37, 99, 235, 0.08)',
                          color: 'primary.main',
                        },
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>
          )}
        </Paper>
      </Popover>
    </Box>
  );
};

export default OTADatePicker;
