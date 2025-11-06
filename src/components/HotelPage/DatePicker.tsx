import React, { useState } from 'react';
import { Box, Button, Popover, Typography, IconButton, Stack, Paper } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday } from '@mui/icons-material';

interface DateRange {
  checkIn: Date | null;
  checkOut: Date | null;
}

const OTADatePicker: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>({
    checkIn: null,
    checkOut: null,
  });
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingCheckOut, setSelectingCheckOut] = useState(false);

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
    if (date.getTime() === 0) return;

    if (!dateRange.checkIn || selectingCheckOut) {
      if (!dateRange.checkIn) {
        setDateRange({ checkIn: date, checkOut: null });
        setSelectingCheckOut(true);
      } else {
        if (date > dateRange.checkIn) {
          setDateRange({ ...dateRange, checkOut: date });
          setSelectingCheckOut(false);
          setTimeout(handleClose, 300);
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
    if (!dateRange.checkIn || !dateRange.checkOut || date.getTime() === 0) return false;
    return date > dateRange.checkIn && date < dateRange.checkOut;
  };

  const isSelected = (date: Date): boolean => {
    if (date.getTime() === 0) return false;
    return dateRange.checkIn?.toDateString() === date.toDateString() || dateRange.checkOut?.toDateString() === date.toDateString();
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

  const days = getDaysInMonth(currentMonth);
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <Box>
      <Button
        onClick={handleClick}
        variant="outlined"
        startIcon={<CalendarToday sx={{ fontSize: 18 }} />}
        sx={{
          borderColor: 'divider',
          color: 'text.primary',
          textTransform: 'none',
          px: 2,
          py: 1.25,
          borderRadius: 2,
          '&:hover': {
            borderColor: 'text.secondary',
            backgroundColor: 'action.hover',
          },
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Check-in
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              {formatDate(dateRange.checkIn)}
            </Typography>
          </Box>
          <Box sx={{ width: 1, height: 32, bgcolor: 'divider' }} />
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Check-out
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              {formatDate(dateRange.checkOut)}
            </Typography>
          </Box>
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
        sx={{
          mt: 1,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 2,
            width: 320,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
            <IconButton size="small" onClick={() => changeMonth(-1)}>
              <ChevronLeft />
            </IconButton>
            <Typography variant="subtitle2" fontWeight={600}>
              {currentMonth.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </Typography>
            <IconButton size="small" onClick={() => changeMonth(1)}>
              <ChevronRight />
            </IconButton>
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: 0.5,
              mb: 1,
            }}
          >
            {weekDays.map(day => (
              <Typography key={day} variant="caption" color="text.secondary" align="center" sx={{ py: 0.5, fontSize: '0.7rem' }}>
                {day}
              </Typography>
            ))}
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: 0.5,
            }}
          >
            {days.map((date, index) => {
              const isEmpty = date.getTime() === 0;
              const selected = isSelected(date);
              const inRange = isInRange(date);
              const isCheckIn = dateRange.checkIn?.toDateString() === date.toDateString();
              const isCheckOut = dateRange.checkOut?.toDateString() === date.toDateString();

              return (
                <Button
                  key={index}
                  onClick={() => handleDateClick(date)}
                  disabled={isEmpty}
                  sx={{
                    minWidth: 0,
                    width: 38,
                    height: 38,
                    p: 0,
                    borderRadius: isCheckIn ? '8px 0 0 8px' : isCheckOut ? '0 8px 8px 0' : 1,
                    backgroundColor: selected ? 'primary.main' : inRange ? 'action.selected' : 'transparent',
                    color: selected ? 'primary.contrastText' : 'text.primary',
                    fontSize: '0.875rem',
                    '&:hover': {
                      backgroundColor: selected ? 'primary.dark' : inRange ? 'action.selected' : 'action.hover',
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

          {selectingCheckOut && dateRange.checkIn && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>
              Select check-out date
            </Typography>
          )}
        </Paper>
      </Popover>
    </Box>
  );
};

export default OTADatePicker;
