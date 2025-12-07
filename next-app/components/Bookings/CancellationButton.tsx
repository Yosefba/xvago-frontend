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
            'text-green-700 ',
            'border-green-200 ',
            'bg-green-50/50 ',
            'hover:bg-green-100 ',
            'hover:border-green-300 ',
            'hover:shadow-sm hover:shadow-green-200/50 ',
          ],
          buttonState === 'warning' && [
            'text-amber-700 ',
            'border-amber-200 ',
            'bg-amber-50/50 30',
            'hover:bg-amber-100 ',
            'hover:border-amber-300 ',
            'hover:shadow-sm hover:shadow-amber-200/50 ',
          ],
          buttonState === 'destructive' && [
            'text-red-700 ',
            'border-red-200 ',
            'bg-red-50/50 30',
            'hover:bg-red-100 ',
            'hover:border-red-300 ',
            'hover:shadow-sm hover:shadow-red-200/50 ',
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
