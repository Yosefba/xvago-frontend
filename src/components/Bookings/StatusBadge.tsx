// src/components/Bookings/StatusBadge.tsx
import React from 'react';
import { Chip } from '@mui/material';
import {
  CheckCircle,
  Event,
  AlarmOn,
  Celebration,
  HotelOutlined,
} from '@mui/icons-material';
import { Booking } from '../../api/bookings';

interface StatusBadgeProps {
  booking: Booking;
}

type BadgeConfig = {
  color: 'primary' | 'success' | 'warning' | 'default' | 'info';
  text: string;
  icon: React.ReactElement;
};

export function StatusBadge({ booking }: StatusBadgeProps) {
  const getBadgeProps = (): BadgeConfig => {
    if (booking.isCurrent) {
      return {
        color: 'primary',
        text: 'Currently Staying',
        icon: <HotelOutlined />,
      };
    }

    if (booking.isPast) {
      return {
        color: 'default',
        text: 'Completed',
        icon: <CheckCircle />,
      };
    }

    // Upcoming booking
    if (booking.daysUntilCheckIn !== null) {
      if (booking.daysUntilCheckIn === 0) {
        return {
          color: 'success',
          text: 'Check-in Today!',
          icon: <Celebration />,
        };
      }
      if (booking.daysUntilCheckIn <= 7) {
        return {
          color: 'warning',
          text: `${booking.daysUntilCheckIn} day${booking.daysUntilCheckIn === 1 ? '' : 's'} away`,
          icon: <AlarmOn />,
        };
      }
      return {
        color: 'info',
        text: `${booking.daysUntilCheckIn} days away`,
        icon: <Event />,
      };
    }

    return {
      color: 'success',
      text: 'Confirmed',
      icon: <CheckCircle />,
    };
  };

  const { color, text, icon } = getBadgeProps();

  return (
    <Chip
      icon={icon}
      label={text}
      color={color}
      size="medium"
      sx={{
        fontWeight: 600,
        fontSize: '0.875rem',
        px: 0.5,
        '& .MuiChip-icon': {
          fontSize: '1.1rem',
        },
      }}
    />
  );
}
