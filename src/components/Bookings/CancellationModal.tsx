// src/components/Bookings/CancellationModal.tsx
import React, { useState } from 'react';
import { Booking, cancelBooking, CancelBookingResponse } from '../../api/bookings';
import { formatDate } from '../../utils/dateHelpers';

interface CancellationModalProps {
  booking: Booking;
  onClose: () => void;
  onSuccess: () => void;
}

export function CancellationModal({ booking, onClose, onSuccess }: CancellationModalProps) {
  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResponse, setSuccessResponse] = useState<CancelBookingResponse | null>(null);

  const handleCancel = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      const response = await cancelBooking(booking.bookingReference);
      setSuccessResponse(response);
      // Wait 3 seconds to show success message before closing
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 3000);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to cancel booking. Please contact support.';
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '500px',
          width: '90%',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ margin: '0 0 16px 0', fontSize: '1.5rem', fontWeight: 600 }}>
          Cancel Booking?
        </h2>

        <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
          <p style={{ margin: '4px 0', fontWeight: 600 }}>{booking.hotel.name}</p>
          <p style={{ margin: '4px 0', color: '#6b7280' }}>
            {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
          </p>
          <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '0.875rem' }}>
            Booking: {booking.bookingReference}
          </p>
        </div>

        {isFree ? (
          <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#d1fae5', borderRadius: '8px' }}>
            <p style={{ margin: '4px 0', color: '#065f46', fontWeight: 500 }}>✓ Free cancellation available</p>
            <p style={{ margin: '4px 0', color: '#065f46' }}>You will receive a full refund</p>
            {booking.cancellation.daysUntilDeadline && (
              <p style={{ margin: '4px 0', color: '#dc2626', fontWeight: 500 }}>
                Free cancellation ends in {booking.cancellation.daysUntilDeadline} days
              </p>
            )}
          </div>
        ) : (
          <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#fee2e2', borderRadius: '8px' }}>
            <p style={{ margin: '4px 0', color: '#991b1b', fontWeight: 500 }}>⚠️ Cancellation fee applies</p>
            <p style={{ margin: '4px 0', color: '#991b1b', fontWeight: 600 }}>
              Cost: {cost} {booking.currency}
            </p>
            <p style={{ margin: '4px 0', color: '#991b1b' }}>
              Refund: {(parseFloat(booking.totalAmount) - parseFloat(cost)).toFixed(2)} {booking.currency}
            </p>
          </div>
        )}

        {booking.cancellation.policies.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: 600 }}>
              Cancellation Policy:
            </h4>
            {booking.cancellation.policies.map((policy, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px',
                  borderBottom: idx < booking.cancellation.policies.length - 1 ? '1px solid #e5e7eb' : 'none',
                }}
              >
                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {policy.startAt ? formatDate(policy.startAt) : 'Now'} -{' '}
                  {policy.endAt ? formatDate(policy.endAt) : 'Check-in'}
                </span>
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                  {policy.amountCharge === '0.00' ? 'Free' : `${policy.amountShow} ${booking.currency}`}
                </span>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#fee2e2', borderRadius: '8px', color: '#991b1b' }}>
            {error}
          </div>
        )}

        {successResponse && (
          <div style={{ marginBottom: '16px', padding: '16px', backgroundColor: '#d1fae5', borderRadius: '8px', border: '2px solid #10b981' }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#065f46', fontSize: '1.125rem', fontWeight: 600 }}>
              ✓ Booking Cancelled Successfully!
            </h3>
            <div style={{ color: '#065f46' }}>
              <p style={{ margin: '4px 0', fontWeight: 500 }}>
                Refund Amount: {successResponse.refund.amount} {successResponse.refund.currency}
              </p>
              <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                Status: {successResponse.refund.status === 'processed' ? 'Processed' :
                         successResponse.refund.status === 'pending_manual_review' ? 'Pending Manual Review' :
                         'Not Applicable'}
              </p>
              <p style={{ margin: '12px 0 4px 0', fontSize: '0.875rem', lineHeight: '1.5' }}>
                {successResponse.message}
              </p>
            </div>
          </div>
        )}

        {!successResponse && (
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              onClick={onClose}
              disabled={isProcessing}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                backgroundColor: 'white',
                color: '#374151',
                fontWeight: 500,
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                opacity: isProcessing ? 0.5 : 1,
              }}
            >
              Keep Booking
            </button>
            <button
              onClick={handleCancel}
              disabled={isProcessing}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: isFree ? '#10b981' : '#ef4444',
                color: 'white',
                fontWeight: 500,
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                opacity: isProcessing ? 0.5 : 1,
              }}
            >
              {isProcessing ? 'Processing...' : 'Confirm Cancellation'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
