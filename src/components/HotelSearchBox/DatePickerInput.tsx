import React from 'react';
import { Box, Typography, alpha, Paper, Divider } from '@mui/material';
import { CalendarToday } from '@mui/icons-material';
import { CalendarArrowDown, CalendarArrowUp } from 'lucide-react';

interface DatePickerInputProps {
  checkIn: Date | null;
  checkOut: Date | null;
  onClick?: () => void;
  onFocus?: () => void;
  placeholder?: string;
  size?: 'small' | 'medium';
  inputRef?: React.RefObject<HTMLInputElement | null>;
  readOnly?: boolean;
  sx?: any;
}

export const DatePickerInput: React.FC<DatePickerInputProps> = ({
  checkIn,
  checkOut,
  onClick,
  onFocus,
  placeholder = 'Select dates',
  size = 'medium',
  inputRef,
  readOnly = false,
  sx,
}) => {
  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDayOfWeek = (date: Date | null): string => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
    });
  };

  const isEmpty = !checkIn && !checkOut;
  const paddingY = size === 'small' ? 1.5 : 2;

  return (
    <Paper
      ref={inputRef as any}
      onClick={onClick}
      onFocus={onFocus}
      tabIndex={0}
      elevation={0}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 1.5,
        px: 2,
        cursor: 'pointer',
        backgroundColor: 'background.paper',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        borderRadius: 0,
        '&:hover': {
          borderColor: 'rgba(0, 0, 0, 0.2)',
          backgroundColor: '#f5f6f7',
        },
        '&:focus-visible': {
          outline: 'none',
          borderColor: 'primary.main',
          boxShadow: (theme: any) =>
            `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}, 0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
        },
        ...sx,
      }}
    >
      {isEmpty ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <CalendarToday
            fontSize="small"
            sx={{
              color: 'text.secondary',
            }}
          />
          <Typography variant="body2" color="text.secondary">
            {placeholder}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
          {/* Check-in */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
            <CalendarArrowUp color="#000000" strokeWidth={1.3} size={25} />
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: checkIn ? 'text.primary' : 'text.secondary',
                  whiteSpace: 'nowrap',
                }}
              >
                {checkIn ? formatDate(checkIn) : 'Check-in'}
              </Typography>
              {checkIn && (
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                  }}
                >
                  {formatDayOfWeek(checkIn)}
                </Typography>
              )}
            </Box>
          </Box>

          <Divider orientation="vertical" flexItem />

          {/* Check-out */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
            <CalendarArrowDown color="#000000" strokeWidth={1.3} size={25} />
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: checkOut ? 'text.primary' : 'text.secondary',
                  whiteSpace: 'nowrap',
                }}
              >
                {checkOut ? formatDate(checkOut) : 'Check-out'}
              </Typography>
              {checkOut && (
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                  }}
                >
                  {formatDayOfWeek(checkOut)}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>
      )}
    </Paper>
  );
};
