'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, IconButton, Button, Tabs, Tab, Chip, Stack, alpha, useTheme } from '@mui/material';
import { CalendarToday, ChevronLeft, ChevronRight } from '@mui/icons-material';

interface DatePickerContentProps {
  checkIn: Date | null;
  checkOut: Date | null;
  onDatesChange: (checkIn: Date | null, checkOut: Date | null) => void;
  showTabs?: boolean;
  enableTouchGestures?: boolean;
  compact?: boolean;
}

export const DatePickerContent: React.FC<DatePickerContentProps> = ({
  checkIn,
  checkOut,
  onDatesChange,
  showTabs = true,
  enableTouchGestures = true,
  compact = false,
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<0 | 1>(0); // 0 = check-in, 1 = check-out
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [tempCheckIn, setTempCheckIn] = useState<Date | null>(checkIn);
  const [tempCheckOut, setTempCheckOut] = useState<Date | null>(checkOut);

  // Touch gesture state for swipe between months
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Reset temp dates when props change
  useEffect(() => {
    setTempCheckIn(checkIn);
    setTempCheckOut(checkOut);
  }, [checkIn, checkOut]);

  // Notify parent of changes
  useEffect(() => {
    onDatesChange(tempCheckIn, tempCheckOut);
  }, [tempCheckIn, tempCheckOut, onDatesChange]);

  // Touch gesture handlers for month navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!enableTouchGestures) return;
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!enableTouchGestures) return;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!enableTouchGestures) return;
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;

    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        changeMonth(1); // Swipe left = next month
      } else {
        changeMonth(-1); // Swipe right = previous month
      }
    }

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

    // Add empty days at the beginning
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(new Date(0));
    }

    // Add actual days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    // Pad to 42 days (6 weeks) to ensure consistent calendar height
    while (days.length < 42) {
      days.push(new Date(0));
    }

    return days;
  };

  const handleDateClick = (date: Date) => {
    if (date.getTime() === 0 || isPastDate(date)) return;

    // MUI X Pro-style logic: Simple and intuitive
    if (!tempCheckIn || (tempCheckIn && tempCheckOut)) {
      // No check-in selected OR both dates selected: Start fresh with new check-in
      setTempCheckIn(date);
      setTempCheckOut(null);
      if (showTabs) {
        setActiveTab(1);
      }
    } else if (tempCheckIn && !tempCheckOut) {
      // Check-in selected, selecting check-out
      if (date > tempCheckIn) {
        // Valid check-out date
        setTempCheckOut(date);
      } else {
        // Date is before or same as check-in: Start fresh
        setTempCheckIn(date);
        setTempCheckOut(null);
        if (showTabs) {
          setActiveTab(1);
        }
      }
    }
  };

  const isInRange = (date: Date): boolean => {
    if (!tempCheckIn || date.getTime() === 0) return false;
    const endDate = tempCheckOut || hoveredDate;
    if (!endDate) return false;
    return date > tempCheckIn && date < endDate;
  };

  const isSelected = (date: Date): boolean => {
    if (date.getTime() === 0) return false;
    return tempCheckIn?.toDateString() === date.toDateString() || tempCheckOut?.toDateString() === date.toDateString();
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

  const formatDate = (date: Date | null): string => {
    if (!date) return 'Select date';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const changeMonth = (offset: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
  };

  const calculateNights = (): number | null => {
    if (!tempCheckIn || !tempCheckOut) return null;
    const diffTime = Math.abs(tempCheckOut.getTime() - tempCheckIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const renderCalendar = () => {
    const days = getDaysInMonth(currentMonth);
    const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    return (
      <Box sx={{ px: compact ? 1 : 2 }}>
        {/* Week days header */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            mb: 1,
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
                fontSize: '0.688rem',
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

        {/* Calendar grid */}
        <Box
          ref={calendarRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            rowGap: 0.5,
            touchAction: enableTouchGestures ? 'pan-y' : 'auto',
          }}
        >
          {days.map((date, index) => {
            const isEmpty = date.getTime() === 0;
            const selected = isSelected(date);
            const inRange = isInRange(date);
            const isPast = isPastDate(date);
            const isToday = !isEmpty && date.toDateString() === new Date().toDateString();
            const weekend = isWeekend(date);

            // Determine if this is a range endpoint
            const isCheckIn = tempCheckIn?.toDateString() === date.toDateString();
            const isCheckOut = tempCheckOut?.toDateString() === date.toDateString();
            const isHoveredEnd = hoveredDate?.toDateString() === date.toDateString() && tempCheckIn && !tempCheckOut;

            // Calculate border radius for range endpoints
            let borderRadius: number | string = 0;
            if (isCheckIn && !tempCheckOut && !hoveredDate) {
              // Only check-in selected, no range: round all corners
              borderRadius = '50%';
            } else if (isCheckIn) {
              // Start of range: round left side
              borderRadius = '50% 0 0 50%';
            } else if (isCheckOut || isHoveredEnd) {
              // End of range: round right side
              borderRadius = '0 50% 50% 0';
            }

            return (
              <Button
                key={index}
                onClick={() => handleDateClick(date)}
                onMouseEnter={() => tempCheckIn && !tempCheckOut && setHoveredDate(date)}
                onMouseLeave={() => setHoveredDate(null)}
                disabled={isEmpty || isPast}
                sx={{
                  minWidth: 0,
                  width: '100%',
                  height: 50,
                  p: 0,
                  borderRadius,
                  backgroundColor: selected
                    ? theme.palette.primary.main
                    : inRange
                    ? alpha(theme.palette.primary.main, 0.08)
                    : 'transparent',
                  color: selected
                    ? theme.palette.primary.contrastText
                    : isPast
                    ? theme.palette.action.disabled
                    : weekend && !selected
                    ? theme.palette.primary.light
                    : theme.palette.text.primary,
                  fontSize: '0.875rem',
                  fontWeight: selected || isToday ? 600 : weekend ? 500 : 400,
                  transition: theme.transitions.create(['background-color', 'color'], {
                    duration: theme.transitions.duration.short,
                  }),
                  border: isToday && !selected ? `1px solid ${alpha(theme.palette.primary.main, 0.5)}` : 'none',
                  '&:hover:not(.Mui-disabled)': {
                    backgroundColor: selected
                      ? theme.palette.primary.dark
                      : inRange
                      ? alpha(theme.palette.primary.main, 0.12)
                      : theme.palette.action.hover,
                  },
                  '&.Mui-disabled': {
                    color: theme.palette.action.disabled,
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

  const bothDatesSelected = tempCheckIn && tempCheckOut;

  return (
    <Box>
      {/* Tabs */}
      {showTabs && (
        <Box sx={{ px: compact ? 1 : 2, pb: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="fullWidth"
            sx={{
              minHeight: 48,
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
                backgroundColor: 'primary.main',
              },
            }}
          >
            <Tab
              label={
                <Box sx={{ py: 0.5 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.688rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    Check-in
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '0.875rem',
                      fontWeight: tempCheckIn ? 600 : 400,
                      color: tempCheckIn ? 'text.primary' : 'text.secondary',
                      mt: 0.5,
                    }}
                  >
                    {formatDate(tempCheckIn)}
                  </Typography>
                </Box>
              }
              sx={{
                textTransform: 'none',
                px: 2,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&.Mui-selected': {
                  color: 'primary.main',
                },
              }}
            />
            <Tab
              label={
                <Box sx={{ py: 0.5 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.688rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    Check-out
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '0.875rem',
                      fontWeight: tempCheckOut ? 600 : 400,
                      color: tempCheckOut ? 'text.primary' : 'text.secondary',
                      mt: 0.5,
                    }}
                  >
                    {formatDate(tempCheckOut)}
                  </Typography>
                </Box>
              }
              disabled={!tempCheckIn}
              sx={{
                textTransform: 'none',
                px: 2,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&.Mui-selected': {
                  color: 'primary.main',
                },
                '&.Mui-disabled': {
                  opacity: 0.4,
                },
              }}
            />
          </Tabs>
        </Box>
      )}

      {/* Selected dates summary */}
      {bothDatesSelected && (
        <Box
          sx={{
            px: compact ? 1 : 2,
            pb: 2,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent="center"
            sx={{
              py: 1.5,
              px: 2,
              backgroundColor: alpha(theme.palette.primary.main, 0.08),
              borderRadius: 2,
            }}
          >
            <CalendarToday sx={{ fontSize: 16, color: 'primary.main' }} />
            <Typography variant="body2" color="text.primary" fontWeight={500} fontSize="0.875rem">
              {formatDate(tempCheckIn)} - {formatDate(tempCheckOut)}
            </Typography>
            <Chip
              label={`${calculateNights()} ${calculateNights() === 1 ? 'night' : 'nights'}`}
              size="small"
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                fontWeight: 600,
                fontSize: '0.75rem',
                height: 24,
              }}
            />
          </Stack>
        </Box>
      )}

      {/* Calendar navigation */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: compact ? 1 : 2,
          pb: 2,
        }}
      >
        <IconButton
          size="small"
          onClick={() => changeMonth(-1)}
          sx={{
            color: 'text.secondary',
            '&:hover': { backgroundColor: theme.palette.action.hover },
          }}
        >
          <ChevronLeft fontSize="small" />
        </IconButton>
        <Typography variant="subtitle2" fontWeight={600} fontSize="0.938rem" color="text.primary">
          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Typography>
        <IconButton
          size="small"
          onClick={() => changeMonth(1)}
          sx={{
            color: 'text.secondary',
            '&:hover': { backgroundColor: theme.palette.action.hover },
          }}
        >
          <ChevronRight fontSize="small" />
        </IconButton>
      </Box>

      {/* Calendar */}
      {renderCalendar()}
    </Box>
  );
};
