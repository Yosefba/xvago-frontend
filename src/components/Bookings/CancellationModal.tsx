// src/components/Bookings/CancellationModal.tsx
import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  IconButton,
  CircularProgress,
  alpha,
} from '@mui/material';
import { Close, WarningAmber, CheckCircle, InfoOutlined } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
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
      // Wait 2 seconds to show success message before closing
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to cancel booking. Please contact support.';
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog
      open
      onClose={isProcessing ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
        },
      }}
    >
      <DialogTitle
        sx={{
          p: 3,
          pb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="h6">Cancel Booking?</Typography>
        {!isProcessing && !successResponse && (
          <IconButton onClick={onClose} size="small">
            <Close fontSize="small" />
          </IconButton>
        )}
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <AnimatePresence mode="wait">
          {!successResponse ? (
            <motion.div
              key="cancel-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Booking Info */}
              <Box
                sx={{
                  p: 2,
                  mb: 2,
                  bgcolor: 'background.elevated',
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'grey.300',
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {booking.hotel.name}
                </Typography>
                <Typography variant="body2" sx={{ mb: 0.5 }}>
                  {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                  Ref: {booking.bookingReference}
                </Typography>
              </Box>

              {/* Cancellation Cost Info */}
              {isFree ? (
                <Alert
                  icon={<CheckCircle />}
                  severity="success"
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Free cancellation available
                  </Typography>
                  <Typography variant="body2">You will receive a full refund</Typography>
                  {booking.cancellation.daysUntilDeadline && (
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.75, fontWeight: 500 }}>
                      Free cancellation ends in {booking.cancellation.daysUntilDeadline} day
                      {booking.cancellation.daysUntilDeadline > 1 ? 's' : ''}
                    </Typography>
                  )}
                </Alert>
              ) : (
                <Alert
                  icon={<WarningAmber />}
                  severity="warning"
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Cancellation fee applies
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Cost: {cost} {booking.currency}
                  </Typography>
                  <Typography variant="body2">
                    Refund: {(parseFloat(booking.totalAmount) - parseFloat(cost)).toFixed(2)} {booking.currency}
                  </Typography>
                </Alert>
              )}

              {/* Cancellation Policy */}
              {booking.cancellation.policies.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                    Cancellation Policy
                  </Typography>
                  <Box
                    sx={{
                      border: 1,
                      borderColor: 'grey.300',
                      borderRadius: 2,
                      overflow: 'hidden',
                    }}
                  >
                    {booking.cancellation.policies.map((policy, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          p: 1.5,
                          bgcolor: idx % 2 === 0 ? 'background.elevated' : 'background.paper',
                        }}
                      >
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {policy.startAt ? formatDate(policy.startAt) : 'Now'} - {policy.endAt ? formatDate(policy.endAt) : 'Check-in'}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {policy.amountCharge === '0.00' ? 'Free' : `${policy.amountShow} ${booking.currency}`}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}

              {/* Error Message */}
              {error && (
                <Alert
                  severity="error"
                  icon={<InfoOutlined />}
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="body2">{error}</Typography>
                </Alert>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}>
                  <CheckCircle sx={{ fontSize: '4rem', color: 'success.main', mb: 2 }} />
                </motion.div>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.dark', mb: 1.5 }}>
                  Booking Cancelled Successfully!
                </Typography>
                <Box
                  sx={theme => ({
                    p: 2,
                    bgcolor: alpha(theme.palette.success.light, 0.2),
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'success.light',
                  })}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.dark', mb: 0.5 }}>
                    Refund Amount: {successResponse.refund.amount} {successResponse.refund.currency}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'success.dark', display: 'block', mb: 1 }}>
                    Status:{' '}
                    {successResponse.refund.status === 'processed'
                      ? 'Processed'
                      : successResponse.refund.status === 'pending_manual_review'
                      ? 'Pending Manual Review'
                      : 'Not Applicable'}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'success.dark' }}>
                    {successResponse.message}
                  </Typography>
                </Box>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>

      {!successResponse && (
        <>
          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button
              onClick={onClose}
              disabled={isProcessing}
              variant="outlined"
              color="inherit"
              sx={{
                px: 3,
                fontWeight: 600,
                borderColor: 'grey.300',
                color: 'text.secondary',
                '&:hover': {
                  borderColor: 'grey.400',
                  bgcolor: 'background.elevated',
                },
              }}
            >
              Keep Booking
            </Button>
            <Button
              onClick={handleCancel}
              disabled={isProcessing}
              variant="contained"
              color={isFree ? 'success' : 'error'}
              disableElevation
              startIcon={isProcessing ? <CircularProgress size={16} color="inherit" /> : null}
              sx={{
                px: 3,
                fontWeight: 600,
              }}
            >
              {isProcessing ? 'Processing...' : 'Confirm Cancellation'}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
