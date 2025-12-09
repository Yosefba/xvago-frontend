// hooks/useBookingMutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelBooking, CancelBookingResponse } from '../lib/api/bookings';

/**
 * React Query mutation hook for cancelling a booking
 *
 * Features:
 * - Automatic cache invalidation after successful cancellation
 * - Error handling
 * - Loading state
 * - Success/error callbacks
 *
 * @returns Mutation object with mutate function and state
 */
export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation<CancelBookingResponse, Error, string>({
    mutationFn: (bookingReference: string) => cancelBooking(bookingReference),

    // Automatically invalidate bookings cache after successful cancellation
    onSuccess: () => {
      // Invalidate all bookings queries to refetch fresh data
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },

    // Optional: Add retry logic for network errors
    retry: 1,
  });
}

/**
 * Example usage in a component:
 *
 * ```tsx
 * const cancelMutation = useCancelBooking();
 *
 * const handleCancel = async (bookingReference: string) => {
 *   try {
 *     const result = await cancelMutation.mutateAsync(bookingReference);
 *     console.log('Cancellation successful:', result);
 *   } catch (error) {
 *     console.error('Cancellation failed:', error);
 *   }
 * };
 *
 * return (
 *   <Button
 *     onClick={() => handleCancel('ABC123')}
 *     disabled={cancelMutation.isPending}
 *   >
 *     {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Booking'}
 *   </Button>
 * );
 * ```
 */
