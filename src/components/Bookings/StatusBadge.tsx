// src/components/Bookings/StatusBadge.tsx
import { Chip } from '@mui/material';
import {
  CheckCircle,
  Event,
  AlarmOn,
  Celebration,
  HotelOutlined,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Booking } from '../../api/bookings';

interface StatusBadgeProps {
  booking: Booking;
}

type BadgeConfig = {
  bgcolor: string;
  color: string;
  text: string;
  icon: React.ReactElement;
};

export function StatusBadge({ booking }: StatusBadgeProps) {
  const getBadgeProps = (): BadgeConfig => {
    if (booking.isCurrent) {
      return {
        bgcolor: '#2563eb',
        color: '#fff',
        text: 'Currently Staying',
        icon: <HotelOutlined />,
      };
    }

    if (booking.isPast) {
      return {
        bgcolor: '#71717a',
        color: '#fff',
        text: 'Completed',
        icon: <CheckCircle />,
      };
    }

    // Upcoming booking
    if (booking.daysUntilCheckIn !== null) {
      if (booking.daysUntilCheckIn === 0) {
        return {
          bgcolor: '#10b981',
          color: '#fff',
          text: 'Check-in Today',
          icon: <Celebration />,
        };
      }
      if (booking.daysUntilCheckIn <= 7) {
        return {
          bgcolor: '#f59e0b',
          color: '#fff',
          text: `${booking.daysUntilCheckIn} day${booking.daysUntilCheckIn === 1 ? '' : 's'} away`,
          icon: <AlarmOn />,
        };
      }
      return {
        bgcolor: '#8b5cf6',
        color: '#fff',
        text: `${booking.daysUntilCheckIn} days away`,
        icon: <Event />,
      };
    }

    return {
      bgcolor: '#10b981',
      color: '#fff',
      text: 'Confirmed',
      icon: <CheckCircle />,
    };
  };

  const { bgcolor, color, text, icon } = getBadgeProps();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <Chip
        icon={icon}
        label={text}
        size="small"
        sx={{
          bgcolor,
          color,
          fontWeight: 600,
          fontSize: '0.75rem',
          px: 0.5,
          height: 28,
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          backdropFilter: 'blur(10px)',
          '& .MuiChip-icon': {
            fontSize: '1rem',
            color: color,
          },
          '& .MuiChip-label': {
            px: 0.75,
          },
        }}
      />
    </motion.div>
  );
}
