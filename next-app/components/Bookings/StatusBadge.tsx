'use client';
// components/Bookings/StatusBadge.tsx
import { CheckCircle, Calendar, AlarmClock, PartyPopper, Hotel } from 'lucide-react';
import { motion } from 'framer-motion';
import { Booking } from '../../lib/api/bookings';
import { Badge } from '../ui/badge';

interface StatusBadgeProps {
  booking: Booking;
}

type BadgeConfig = {
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
  className: string;
  text: string;
  icon: React.ReactElement;
};

export function StatusBadge({ booking }: StatusBadgeProps) {
  const getBadgeProps = (): BadgeConfig => {
    if (booking.isCurrent) {
      return {
        variant: 'default',
        className: 'bg-primary text-primary-foreground shadow-md',
        text: 'Currently Staying',
        icon: <Hotel className="h-3.5 w-3.5" />,
      };
    }

    if (booking.isPast) {
      return {
        variant: 'secondary',
        className: 'bg-muted text-muted-foreground shadow-md',
        text: 'Completed',
        icon: <CheckCircle className="h-3.5 w-3.5" />,
      };
    }

    // Upcoming booking
    if (booking.daysUntilCheckIn !== null) {
      if (booking.daysUntilCheckIn === 0) {
        return {
          variant: 'default',
          className: 'bg-green-600 text-white hover:bg-green-700 shadow-md',
          text: 'Check-in Today',
          icon: <PartyPopper className="h-3.5 w-3.5" />,
        };
      }

      if (booking.daysUntilCheckIn <= 7) {
        return {
          variant: 'default',
          className: 'bg-amber-500 text-white hover:bg-amber-600 shadow-md',
          text: `${booking.daysUntilCheckIn} day${booking.daysUntilCheckIn === 1 ? '' : 's'} away`,
          icon: <AlarmClock className="h-3.5 w-3.5" />,
        };
      }

      return {
        variant: 'default',
        className: 'bg-blue-500 text-white hover:bg-blue-600 shadow-md',
        text: `${booking.daysUntilCheckIn} days away`,
        icon: <Calendar className="h-3.5 w-3.5" />,
      };
    }

    return {
      variant: 'default',
      className: 'bg-green-600 text-white hover:bg-green-700 shadow-md',
      text: 'Confirmed',
      icon: <CheckCircle className="h-3.5 w-3.5" />,
    };
  };

  const { variant, className, text, icon } = getBadgeProps();

  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
      <Badge variant={variant} className={`flex items-center gap-1.5 px-2 py-1 text-xs font-semibold ${className}`}>
        {icon}
        {text}
      </Badge>
    </motion.div>
  );
}
