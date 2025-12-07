'use client';

// components/Bookings/CancellationButton.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';
import { Booking } from '../../lib/api/bookings';
import { CancellationModal } from './CancellationModal';
import { cn } from '@/lib/utils';

interface CancellationButtonProps {
  booking: Booking;
  onSuccess: () => void;
}

export function CancellationButton({ booking, onSuccess }: CancellationButtonProps) {
  const [showModal, setShowModal] = useState(false);

  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;
  const daysLeft = booking.cancellation.daysUntilDeadline;

  const getButtonState = () => {
    if (isFree && daysLeft && daysLeft <= 3) {
      return 'warning';
    }
    if (isFree) {
      return 'success';
    }
    return 'destructive';
  };

  const buttonState = getButtonState();
  const buttonLabel = isFree ? 'Cancel for Free' : `Cancel (${cost} ${booking.currency})`;

  return (
    <>
      <Button
        variant="outline"
        size="default"
        onClick={() => setShowModal(true)}
        className={cn(
          'gap-2 font-semibold transition-all duration-200',
          buttonState === 'success' && [
            'text-emerald-700 ',
            'border-emerald-200 ',
            'bg-emerald-50/50 ',
            'hover:bg-emerald-100 ',
            'hover:border-emerald-300 ',
            'hover:shadow-sm hover:shadow-emerald-200/50 ',
            'dark:text-emerald-400',
            'dark:border-emerald-900/50 ',
            'dark:bg-emerald-950/50 ',
            'dark:hover:bg-emerald-950 ',
            'dark:hover:border-emerald-800 ',
            'dark:hover:shadow-sm dark:hover:shadow-emerald-900/50 ',
          ],
          buttonState === 'warning' && [
            'text-amber-700 ',
            'border-amber-200 ',
            'bg-amber-50/50 ',
            'hover:bg-amber-100 ',
            'hover:border-amber-300 ',
            'hover:shadow-sm hover:shadow-amber-200/50 ',
            'dark:text-amber-400',
            'dark:border-amber-900/50 ',
            'dark:bg-amber-950/50 ',
            'dark:hover:bg-amber-950 ',
            'dark:hover:border-amber-800 ',
            'dark:hover:shadow-sm dark:hover:shadow-amber-900/50 ',
          ],
          buttonState === 'destructive' && [
            'text-destructive ',
            'border-destructive/30 ',
            'bg-destructive/10 ',
            'hover:bg-destructive/20 ',
            'hover:border-destructive/40 ',
            'hover:shadow-sm hover:shadow-destructive/20 ',
          ],
        )}
      >
        <XCircle className="w-4 h-4 shrink-0" />
        <div className="flex items-baseline gap-1.5">
          <span>{buttonLabel}</span>
          {isFree && daysLeft && daysLeft <= 7 && (
            <span className="text-xs opacity-75 font-medium whitespace-nowrap">
              ({daysLeft} day{daysLeft === 1 ? '' : 's'} left)
            </span>
          )}
        </div>
      </Button>

      {showModal && <CancellationModal booking={booking} onClose={() => setShowModal(false)} onSuccess={onSuccess} />}
    </>
  );
}
