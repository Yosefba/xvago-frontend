import React, { useState } from 'react';
import { Box, Button, Popover, Typography, IconButton, Stack, Paper } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday } from '@mui/icons-material';
import { useSearch } from '../../context/SearchContext';

interface OTADatePickerProps {
  compact?: boolean;
}

const OTADatePicker: React.FC<OTADatePickerProps> = ({ compact = false }) => {
  const { dateRange, setDateRange } = useSearch();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingCheckOut, setSelectingCheckOut] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectingCheckOut(false);
  };

  const open = Boolean(anchorEl);

  const getDaysInMonth = (date: Date): Date[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: Date[] = [];

    // Add empty slots for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(new Date(0));
    }

    // Add actual days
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
    const start = dateRange.checkIn;
    const end = endDate;
    return date > start && date < end;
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

  const formatDate = (date: Date | null): string => {
    if (!date) return 'Select date';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const changeMonth = (offset: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
  };

  const calculateNights = (): number | null => {
    if (!dateRange.checkIn || !dateRange.checkOut) return null;
    const diffTime = Math.abs(dateRange.checkOut.getTime() - dateRange.checkIn.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const days = getDaysInMonth(currentMonth);
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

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
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              <ChevronLeft fontSize="small" />
            </IconButton>
            <Typography variant="subtitle2" fontWeight={600} fontSize="0.875rem" color="text.primary">
              {currentMonth.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </Typography>
            <IconButton
              size="small"
              onClick={() => changeMonth(1)}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              <ChevronRight fontSize="small" />
            </IconButton>
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: compact ? 0.25 : 0.5,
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
                  fontSize: compact ? '0.656rem' : '0.688rem',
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
              gap: compact ? 0.25 : 0.5,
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

              return (
                <Button
                  key={index}
                  onClick={() => handleDateClick(date)}
                  onMouseEnter={() => setHoveredDate(date)}
                  onMouseLeave={() => setHoveredDate(null)}
                  disabled={isEmpty || isPast}
                  sx={{
                    minWidth: 0,
                    width: compact ? 34 : 38,
                    height: compact ? 34 : 38,
                    p: 0,
                    borderRadius: isCheckIn ? '6px 0 0 6px' : isCheckOut ? '0 6px 6px 0' : 1,
                    backgroundColor: selected
                      ? 'rgba(37, 99, 235, 1)'
                      : inRange
                      ? 'rgba(37, 99, 235, 0.08)'
                      : 'transparent',
                    color: selected ? '#ffffff' : isPast ? 'rgba(0, 0, 0, 0.2)' : 'text.primary',
                    fontSize: compact ? '0.813rem' : '0.875rem',
                    fontWeight: selected || isToday ? 600 : 400,
                    transition: 'all 0.15s ease-in-out',
                    position: 'relative',
                    border: isToday && !selected ? '1px solid rgba(37, 99, 235, 0.3)' : 'none',
                    '&:hover:not(.Mui-disabled)': {
                      backgroundColor: selected
                        ? 'rgba(37, 99, 235, 0.9)'
                        : inRange
                        ? 'rgba(37, 99, 235, 0.12)'
                        : 'rgba(0, 0, 0, 0.04)',
                      transform: selected ? 'none' : 'scale(1.05)',
                    },
                    '&.Mui-disabled': {
                      opacity: 0,
                      cursor: 'not-allowed',
                    },
                  }}
                >
                  {isEmpty ? '' : date.getDate()}
                </Button>
              );
            })}
          </Box>

          {selectingCheckOut && dateRange.checkIn && (
            <Box
              sx={{
                mt: 2,
                pt: 2,
                borderTop: '1px solid rgba(0, 0, 0, 0.06)',
              }}
            >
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
        </Paper>
      </Popover>
    </Box>
  );
};

export default OTADatePicker;
