// src/utils/bookingHelpers.ts
import { Booking } from '../api/bookings';

export function getBookingStatusText(booking: Booking): string {
  if (booking.isCurrent) return 'Currently Staying';
  if (booking.isPast) return 'Completed';
  if (booking.daysUntilCheckIn === 0) return 'Check-in Today';
  if (booking.daysUntilCheckIn === 1) return 'Check-in Tomorrow';
  return `${booking.daysUntilCheckIn} days until check-in`;
}

export function shouldShowCancellationWarning(booking: Booking): boolean {
  return booking.cancellation.isCancellable &&
         booking.cancellation.daysUntilDeadline !== null &&
         booking.cancellation.daysUntilDeadline <= 7;
}

export function getCancellationButtonText(booking: Booking): string {
  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;

  if (isFree) return 'Cancel for Free';
  if (cost === '0.00') return 'Cancel Booking';
  return `Cancel (${cost} ${booking.currency})`;
}
