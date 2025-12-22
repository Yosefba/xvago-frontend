'use client'

// components/Bookings/CancellationModal.tsx
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { AnimatePresence, motion } from 'framer-motion'
import { X, AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Booking, cancelBooking, CancelBookingResponse } from '../../lib/api/bookings'
import { formatDate } from '../../utils/dateHelpers'

interface CancellationModalProps {
  booking: Booking
  onClose: () => void
  onSuccess: () => void
}

export function CancellationModal({ booking, onClose, onSuccess }: CancellationModalProps) {
  const t = useTranslations('bookings.cancellationModal')
  const isFree = booking.cancellation.isCancellable
  const cost = booking.cancellation.currentCancellationCost
  const refundAmount = (parseFloat(booking.totalAmount || '0') - parseFloat(cost || '0')).toFixed(2)

  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successResponse, setSuccessResponse] = useState<CancelBookingResponse | null>(null)

  const handleCancel = async () => {
    setIsProcessing(true)
    setError(null)
    try {
      const response = await cancelBooking(booking.bookingReference)
      setSuccessResponse(response)
      // Wait 2 seconds to show success message before closing
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 2000)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } }; message?: string }
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        'Failed to cancel booking. Please contact support.'
      setError(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={open => {
        if (!open && !isProcessing) {
          onClose()
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="text-foreground w-full max-w-xl rounded-2xl p-5 text-base leading-relaxed sm:p-6"
        onInteractOutside={event => isProcessing && event.preventDefault()}
        onEscapeKeyDown={event => isProcessing && event.preventDefault()}
      >
        <div className="flex items-start justify-between gap-4 pb-1">
          <DialogTitle className="text-lg font-semibold">{t('title')}</DialogTitle>
          {!isProcessing && !successResponse && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">{t('close')}</span>
            </Button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {!successResponse ? (
            <motion.div
              key="cancel-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Booking Info */}
              <div className="border-border bg-card/70 text-foreground rounded-2xl border p-4 shadow-sm">
                <div className="text-base font-semibold">{booking.hotel.name}</div>
                <div className="text-muted-foreground text-sm">
                  {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                </div>
                <div className="text-muted-foreground mt-1 font-mono text-xs">
                  {t('reference', { ref: booking.bookingReference })}
                </div>
              </div>

              {/* Cancellation Cost Info */}
              {isFree ? (
                <Alert className="border-primary/5 bg-primary/5 text-foreground">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-500!" />
                  <div className="flex gap-2">
                    <div className="flex flex-col">
                      <AlertTitle className="font-semibold">{t('free.title')}</AlertTitle>
                      <AlertDescription className="text-foreground/80 text-sm">
                        {t('free.refund')}
                        {booking.cancellation.daysUntilDeadline && (
                          <span className="mt-1 block font-medium">
                            {t('free.endsIn', {
                              count: booking.cancellation.daysUntilDeadline,
                            })}
                          </span>
                        )}
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>
              ) : (
                <Alert className="border-destructive/30 bg-destructive/10 text-destructive">
                  <AlertTriangle className="text-destructive h-5 w-5" />
                  <div>
                    <AlertTitle className="font-semibold">{t('fee.title')}</AlertTitle>
                    <AlertDescription className="text-destructive/90 space-y-0.5 text-sm">
                      <div className="font-semibold">
                        {t('fee.cost', { amount: cost, currency: booking.currency })}
                      </div>
                      <div>
                        {t('fee.refund', { amount: refundAmount, currency: booking.currency })}
                      </div>
                    </AlertDescription>
                  </div>
                </Alert>
              )}

              {/* Cancellation Policy */}
              {booking.cancellation.policies.length > 0 && (
                <div className="space-y-2">
                  <div className="text-foreground text-sm font-semibold">{t('policy.title')}</div>
                  <div className="border-border overflow-hidden rounded-xl border">
                    {booking.cancellation.policies.map((policy, idx) => (
                      <div
                        key={`${policy.startAt ?? 'now'}-${policy.endAt ?? 'checkin'}-${idx}`}
                        className={[
                          'flex items-center justify-between px-3 py-2.5 text-sm',
                          idx % 2 === 0 ? 'bg-muted/60 dark:bg-muted/40' : 'bg-background',
                        ].join(' ')}
                      >
                        <span className="text-muted-foreground">
                          {policy.startAt ? formatDate(policy.startAt) : t('policy.now')} -{' '}
                          {policy.endAt ? formatDate(policy.endAt) : t('policy.checkIn')}
                        </span>
                        <span className="text-foreground font-semibold">
                          {policy.amountCharge === '0.00'
                            ? t('policy.free')
                            : t('policy.amount', {
                                amount: policy.amountShow,
                                currency: booking.currency,
                              })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <Alert
                  variant="destructive"
                  className="border-destructive/30 bg-destructive/10 text-destructive"
                >
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-sm">{error}</AlertDescription>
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
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                >
                  <CheckCircle2 className="mx-auto mb-3 h-14 w-14 text-emerald-500 dark:text-emerald-400" />
                </motion.div>
                <div className="text-foreground text-lg font-semibold">{t('success.title')}</div>
                <div className="border-primary/10 bg-primary/10 text-foreground mt-3 rounded-2xl border px-4 py-3 text-left shadow-sm">
                  <div className="text-sm font-semibold">
                    {t('success.refundAmount', {
                      amount: successResponse.refund.amount,
                      currency: successResponse.refund.currency,
                    })}
                  </div>
                  <div className="text-foreground/70 text-xs">
                    {t('success.status')}{' '}
                    {successResponse.refund.status === 'processed'
                      ? t('success.statusProcessed')
                      : successResponse.refund.status === 'pending_manual_review'
                        ? t('success.statusPending')
                        : t('success.statusNotApplicable')}
                  </div>
                  <div className="text-foreground/80 mt-1 text-sm">{successResponse.message}</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!successResponse && (
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isProcessing}
              onClick={onClose}
              size="lg"
              className="border-border text-muted-foreground hover:bg-muted rounded-xl"
            >
              {t('keepBooking')}
            </Button>
            <Button
              type="button"
              size="lg"
              disabled={isProcessing}
              onClick={handleCancel}
              className={[
                'rounded-xl px-4 font-semibold',
                isFree
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
              ].join(' ')}
            >
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t('processing')}
                </span>
              ) : (
                t('confirm')
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
