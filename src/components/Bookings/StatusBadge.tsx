// src/components/Bookings/StatusBadge.tsx
import { Chip, useTheme } from '@mui/material';
import { CheckCircle, Event, AlarmOn, Celebration, HotelOutlined } from '@mui/icons-material';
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
  const theme = useTheme();

  const getBadgeProps = (): BadgeConfig => {
    if (booking.isCurrent) {
      return {
        bgcolor: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        text: 'Currently Staying',
        icon: <HotelOutlined />,
      };
    }

    if (booking.isPast) {
      return {
        bgcolor: theme.palette.grey[500],
        color: theme.palette.common.white,
        text: 'Completed',
        icon: <CheckCircle />,
      };
    }

    // Upcoming booking
    if (booking.daysUntilCheckIn !== null) {
      if (booking.daysUntilCheckIn === 0) {
        return {
          bgcolor: theme.palette.success.main,
          color: theme.palette.success.contrastText,
          text: 'Check-in Today',
          icon: <Celebration />,
        };
      }
      if (booking.daysUntilCheckIn <= 7) {
        return {
          bgcolor: theme.palette.warning.main,
          color: theme.palette.warning.contrastText,
          text: `${booking.daysUntilCheckIn} day${booking.daysUntilCheckIn === 1 ? '' : 's'} away`,
          icon: <AlarmOn />,
        };
      }
      return {
        bgcolor: theme.palette.info.main,
        color: theme.palette.info.contrastText,
        text: `${booking.daysUntilCheckIn} days away`,
        icon: <Event />,
      };
    }

    return {
      bgcolor: theme.palette.success.main,
      color: theme.palette.success.contrastText,
      text: 'Confirmed',
      icon: <CheckCircle />,
    };
  };

  const { bgcolor, color, text, icon } = getBadgeProps();

  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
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
          boxShadow: theme.shadows[3],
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
