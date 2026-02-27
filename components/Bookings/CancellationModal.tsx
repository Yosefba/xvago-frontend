'use client'

// components/Bookings/CancellationModal.tsx
import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Calendar,
  Hotel,
  FileText,
  RefreshCw,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { useIsMobile } from '@/hooks/use-mobile'
import { Booking, cancelBooking, CancelBookingResponse } from '../../lib/api/bookings'
import { formatDate } from '../../utils/dateHelpers'
import { formatCurrencyAmount } from '@/lib/currency/display'

interface CancellationModalProps {
  booking: Booking
  onClose: () => void
  onSuccess: () => void
}

type CancellationState =
  | { status: 'confirming' }
  | { status: 'processing' }
  | { status: 'success'; response: CancelBookingResponse }
  | { status: 'error'; message: string }

export function CancellationModal({ booking, onClose, onSuccess }: CancellationModalProps) {
  const t = useTranslations('bookings.cancellationModal')
  const locale = useLocale()
  const isMobile = useIsMobile()
  const isFree = booking.cancellation.isCancellable
  const cost = booking.cancellation.currentCancellationCost
  const refundAmount = (parseFloat(booking.totalAmount || '0') - parseFloat(cost || '0')).toFixed(2)
  const costWithCurrency =
    formatCurrencyAmount(cost, booking.currency, locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) ?? `${cost} ${booking.currency}`
  const refundWithCurrency =
    formatCurrencyAmount(refundAmount, booking.currency, locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) ?? `${refundAmount} ${booking.currency}`

  const [state, setState] = useState<CancellationState>({ status: 'confirming' })

  const handleCancel = async () => {
    setState({ status: 'processing' })
    try {
      const response = await cancelBooking(booking.bookingReference)
      setState({ status: 'success', response })
      // Wait 2 seconds to show success message before closing
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 2000)
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: { error?: string } }
        message?: string
      }
      const errorMessage =
        error.response?.data?.error || error.message || t('error.fallbackMessage')
      setState({ status: 'error', message: errorMessage })
    }
  }

  const isProcessing = state.status === 'processing'
  const isSuccess = state.status === 'success'
  const isError = state.status === 'error'

  // Header content
  const headerContent = (
    <>
      <h2 className="text-lg font-semibold">{t('title')}</h2>
      {!isProcessing && !isSuccess && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground -mr-2 shrink-0"
          aria-label={t('close')}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </>
  )

  // Main content
  const mainContent = (
    <AnimatePresence mode="wait">
      {!isSuccess ? (
        <motion.div
          key="cancel-form"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {/* Booking Info Card */}
          <div className="border-border bg-card/50 text-foreground overflow-hidden rounded-2xl border shadow-sm">
            <div className="flex items-start gap-3 p-4">
              <div className="bg-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <Hotel className="text-primary h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-base font-semibold">{booking.hotel.name}</div>
                <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                  </span>
                </div>
                <div className="text-muted-foreground mt-1 flex items-center gap-1.5 font-mono text-xs">
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span>{t('reference', { ref: booking.bookingReference })}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Cancellation Cost Info */}
          {isFree ? (
            <Alert className="border-green-500/20 bg-green-500/10 dark:border-green-500/30 dark:bg-green-500/15">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
              <div className="flex flex-col gap-1">
                <AlertTitle className="font-semibold text-green-800 dark:text-green-200">
                  {t('free.title')}
                </AlertTitle>
                <AlertDescription className="text-sm text-green-700/90 dark:text-green-300/90">
                  {t('free.refund')}
                  {booking.cancellation.daysUntilDeadline && (
                    <span className="mt-1.5 block font-medium">
                      {t('free.endsIn', {
                        count: booking.cancellation.daysUntilDeadline,
                      })}
                    </span>
                  )}
                </AlertDescription>
              </div>
            </Alert>
          ) : (
            <Alert className="border-destructive/20 bg-destructive/10 dark:border-destructive/30 dark:bg-destructive/15">
              <AlertTriangle className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div className="flex flex-col gap-1">
                <AlertTitle className="text-destructive font-semibold">{t('fee.title')}</AlertTitle>
                <AlertDescription className="text-destructive/90 space-y-1 text-sm">
                  <div className="font-semibold">
                    {t('fee.cost', { amountWithCurrency: costWithCurrency })}
                  </div>
                  <div>
                    {t('fee.refund', { amountWithCurrency: refundWithCurrency })}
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
                      'flex items-center justify-between gap-4 px-3 py-2.5 text-sm',
                      idx % 2 === 0 ? 'bg-muted/60 dark:bg-muted/40' : 'bg-background',
                    ].join(' ')}
                  >
                    <span className="text-muted-foreground shrink-0">
                      {policy.startAt ? formatDate(policy.startAt) : t('policy.now')} -{' '}
                      {policy.endAt ? formatDate(policy.endAt) : t('policy.checkIn')}
                    </span>
                    <span className="text-foreground font-semibold">
                      {policy.amountCharge === '0.00'
                        ? t('policy.free')
                        : t('policy.amount', {
                            amountWithCurrency:
                              formatCurrencyAmount(policy.amountShow, booking.currency, locale, {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 2,
                              }) ?? `${policy.amountShow} ${booking.currency}`,
                          })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Message */}
          {isError && (
            <Alert variant="destructive" className="border-destructive/30 bg-destructive/10">
              <Info className="h-4 w-4 shrink-0" />
              <AlertDescription className="text-sm">{state.message}</AlertDescription>
            </Alert>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="success"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="py-2"
        >
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10"
            >
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </motion.div>
            <div className="text-foreground mb-2 text-xl font-semibold">{t('success.title')}</div>
            <p className="text-muted-foreground mb-4 text-sm">
              {(state as { response: CancelBookingResponse }).response.message}
            </p>

            <div className="border-primary/10 bg-primary/5 text-foreground rounded-2xl border p-4 text-left shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  {t('success.refundAmountLabel')}
                </span>
                <span className="text-lg font-semibold">
                  {formatCurrencyAmount(
                    (state as { response: CancelBookingResponse }).response.refund.amount,
                    (state as { response: CancelBookingResponse }).response.refund.currency,
                    locale,
                    {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2,
                    }
                  ) ??
                    `${(state as { response: CancelBookingResponse }).response.refund.amount} ${(state as { response: CancelBookingResponse }).response.refund.currency}`}
                </span>
              </div>
              <div className="border-border border-t pt-2">
                <div className="text-muted-foreground flex items-center justify-between text-sm">
                  <span>{t('success.status')}</span>
                  <span
                    className={[
                      'font-medium',
                      (state as { response: CancelBookingResponse }).response.refund.status ===
                      'processed'
                        ? 'text-green-600 dark:text-green-400'
                        : (state as { response: CancelBookingResponse }).response.refund.status ===
                            'pending_manual_review'
                          ? 'text-amber-600 dark:text-amber-400'
                          : '',
                    ].join(' ')}
                  >
                    {(state as { response: CancelBookingResponse }).response.refund.status ===
                    'processed'
                      ? t('success.statusProcessed')
                      : (state as { response: CancelBookingResponse }).response.refund.status ===
                          'pending_manual_review'
                        ? t('success.statusPending')
                        : t('success.statusNotApplicable')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  // Action buttons
  const actionButtons = !isSuccess && (
    <div
      className={[
        'flex gap-3 pt-4',
        isMobile ? 'flex-col' : 'flex-col-reverse sm:flex-row sm:justify-end',
      ].join(' ')}
    >
      <Button
        type="button"
        variant="outline"
        disabled={isProcessing}
        onClick={onClose}
        size="lg"
        className="border-border text-muted-foreground hover:bg-muted h-12 rounded-xl"
      >
        {t('keepBooking')}
      </Button>
      <Button
        type="button"
        size="lg"
        disabled={isProcessing}
        onClick={handleCancel}
        className={[
          'h-12 rounded-xl px-6 font-semibold',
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
        ) : isError ? (
          <span className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            {t('tryAgain')}
          </span>
        ) : (
          t('confirm')
        )}
      </Button>
    </div>
  )

  // Mobile: Use Drawer
  if (isMobile) {
    return (
      <Drawer
        open
        onOpenChange={open => {
          if (!open && !isProcessing) {
            onClose()
          }
        }}
      >
        <DrawerContent
          className="max-h-[90vh]"
          onInteractOutside={event => isProcessing && event.preventDefault()}
          onEscapeKeyDown={event => isProcessing && event.preventDefault()}
        >
          <div className="overflow-y-auto overscroll-contain">
            {/* Accessibility: Hidden title and description for screen readers */}
            <VisuallyHidden>
              <DrawerTitle>{t('title')}</DrawerTitle>
              <DrawerDescription>{t('description')}</DrawerDescription>
            </VisuallyHidden>

            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-2">
              {headerContent}
            </div>

            {/* Main Content */}
            <div className="px-5 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
              {mainContent}
              {actionButtons}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  // Desktop: Use Dialog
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
        className="text-foreground w-full max-w-lg rounded-2xl p-5 text-base leading-relaxed sm:p-6"
        onInteractOutside={event => isProcessing && event.preventDefault()}
        onEscapeKeyDown={event => isProcessing && event.preventDefault()}
      >
        {/* Accessibility: Hidden title and description for screen readers */}
        <VisuallyHidden>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </VisuallyHidden>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-1">{headerContent}</div>

        {/* Main Content */}
        {mainContent}
        {actionButtons}
      </DialogContent>
    </Dialog>
  )
}
