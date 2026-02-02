'use client'
// components/Bookings/StatusBadge.tsx
import { CheckCircle, Calendar, AlarmClock, PartyPopper, Hotel, XCircle, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import { Booking } from '../../lib/api/bookings'
import { Badge } from '../ui/badge'
import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'

interface StatusBadgeProps {
  booking: Booking
}

// Glass morphism base styles - works in both light and dark mode
// Light mode: higher opacity for visibility on light backgrounds
// Dark mode: standard glass morphism with transparency
const glassBaseStyles = 'border shadow-sm backdrop-blur-md'

// Light mode glass: higher opacity (/40 instead of /20) + subtle inner shadow for depth
// Dark mode glass: standard transparency (/25) with backdrop blur

// Text shadow for improved contrast on glass morphism backgrounds
const textShadowStyles = 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.15)]'

// Helper to determine badge logic - pure function
function getBadgeConfig(booking: Booking) {
  // 1. Cancelled
  if (booking.status === 'cancelled') {
    return {
      className: cn(
        glassBaseStyles,
        'bg-rose-500/40 dark:bg-rose-500/25',
        'text-white dark:text-rose-100',
        'border-rose-400/50 dark:border-rose-700/50'
      ),
      textKey: 'cancelled',
      icon: <XCircle className="h-3.5 w-3.5" />,
    }
  }

  // 2. Currently Staying
  if (booking.isCurrent) {
    return {
      className: cn(
        glassBaseStyles,
        'bg-blue-500/40 dark:bg-blue-500/25',
        'text-white dark:text-blue-100',
        'border-blue-400/50 dark:border-blue-700/50',
        'animate-pulse'
      ),
      textKey: 'stayingNow',
      icon: <Hotel className="h-3.5 w-3.5" />,
    }
  }

  // 3. Completed / Past
  if (booking.isPast || booking.status === 'completed') {
    return {
      className: cn(
        glassBaseStyles,
        'bg-neutral-500/40 dark:bg-neutral-500/25',
        'text-white dark:text-neutral-100',
        'border-neutral-400/50 dark:border-neutral-700/50'
      ),
      textKey: 'completed',
      icon: <CheckCircle className="h-3.5 w-3.5" />,
    }
  }

  // 4. Upcoming / Confirmed
  if (booking.daysUntilCheckIn !== null) {
    if (booking.daysUntilCheckIn === 0) {
      return {
        className: cn(
          glassBaseStyles,
          'bg-emerald-500/40 dark:bg-emerald-500/25',
          'text-white dark:text-emerald-100',
          'border-emerald-400/50 dark:border-emerald-700/50'
        ),
        textKey: 'checkInToday',
        icon: <PartyPopper className="h-3.5 w-3.5" />,
      }
    }

    if (booking.daysUntilCheckIn <= 7) {
      return {
        className: cn(
          glassBaseStyles,
          'bg-emerald-500/40 dark:bg-emerald-500/25',
          'text-white dark:text-emerald-100',
          'border-emerald-400/50 dark:border-emerald-700/50'
        ),
        textKey: 'daysAway',
        count: booking.daysUntilCheckIn,
        icon: <AlarmClock className="h-3.5 w-3.5" />,
      }
    }

    return {
      className: cn(
        glassBaseStyles,
        'bg-emerald-500/40 dark:bg-emerald-500/25',
        'text-white dark:text-emerald-100',
        'border-emerald-400/50 dark:border-emerald-700/50'
      ),
      textKey: 'daysAway',
      count: booking.daysUntilCheckIn,
      icon: <Calendar className="h-3.5 w-3.5" />,
    }
  }

  // Fallback for generic confirmed or pending
  if (booking.status === 'pending_payment') {
    return {
      className: cn(
        glassBaseStyles,
        'bg-amber-500/40 dark:bg-amber-500/25',
        'text-white dark:text-amber-100',
        'border-amber-400/50 dark:border-amber-700/50'
      ),
      textKey: 'pendingPayment',
      icon: <Clock className="h-3.5 w-3.5" />,
    }
  }

  return {
    className: cn(
      glassBaseStyles,
      'bg-emerald-500/40 dark:bg-emerald-500/25',
      'text-white dark:text-emerald-100',
      'border-emerald-400/50 dark:border-emerald-700/50'
    ),
    textKey: 'confirmed',
    icon: <CheckCircle className="h-3.5 w-3.5" />,
  }
}

export function StatusBadge({ booking }: StatusBadgeProps) {
  const t = useTranslations('bookings.status')
  const { className, textKey, icon, count } = getBadgeConfig(booking)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <Badge
        variant="outline"
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1.5',
          'text-xs font-bold',
          textShadowStyles,
          className
        )}
      >
        {icon}
        <span className="leading-none">
          {count !== undefined ? t(textKey, { count }) : t(textKey)}
        </span>
      </Badge>
    </motion.div>
  )
}
