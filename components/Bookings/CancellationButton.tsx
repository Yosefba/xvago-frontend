'use client'

// components/Bookings/CancellationButton.tsx
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Booking } from '../../lib/api/bookings'
import { CancellationModal } from './CancellationModal'
import { cn } from '@/lib/utils'

import { useLocale, useTranslations } from 'next-intl'
import { formatCurrencyAmount } from '@/lib/currency/display'

interface CancellationButtonProps {
  booking: Booking
  onSuccess: () => void
}

export function CancellationButton({ booking, onSuccess }: CancellationButtonProps) {
  const t = useTranslations('bookings.cancellationButton')
  const locale = useLocale()
  const [showModal, setShowModal] = useState(false)

  const isFree = booking.cancellation.isCancellable
  const cost = booking.cancellation.currentCancellationCost
  const daysLeft = booking.cancellation.daysUntilDeadline

  const getButtonState = () => {
    if (isFree && daysLeft && daysLeft <= 3) {
      return 'warning'
    }
    if (isFree) {
      return 'success'
    }
    return 'destructive'
  }

  const buttonState = getButtonState()
  const amountWithCurrency =
    formatCurrencyAmount(cost, booking.currency, locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) ?? `${cost} ${booking.currency}`
  const buttonLabel = isFree 
    ? t('freeLabel') 
    : t('paidLabel', { amountWithCurrency })

  const tone = {
    success:
      'bg-emerald-600 text-emerald-50 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 dark:text-emerald-50',
    warning:
      'bg-amber-500 text-amber-950 hover:bg-amber-600 dark:bg-amber-400 dark:hover:bg-amber-500 dark:text-amber-950',
    destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  }[buttonState]

  return (
    <>
      <Button
        variant="default"
        size="default"
        onClick={() => setShowModal(true)}
        className={cn(
          'h-10 gap-2 px-4 text-sm leading-none font-semibold',
          'shadow-none transition-colors duration-200 hover:shadow-sm',
          'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
          'text-primary-foreground rounded-xl',
          tone
        )}
      >
        <div className="flex items-baseline gap-1.5">
          <span>{buttonLabel}</span>
          {isFree && daysLeft && daysLeft <= 7 && (
            <span className="text-xs font-medium whitespace-nowrap opacity-75">
               {t('daysLeft', { count: daysLeft })}
            </span>
          )}
        </div>
      </Button>

      {showModal && (
        <CancellationModal
          booking={booking}
          onClose={() => setShowModal(false)}
          onSuccess={onSuccess}
        />
      )}
    </>
  )
}
