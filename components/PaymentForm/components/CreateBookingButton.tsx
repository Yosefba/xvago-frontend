'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { formatCurrency } from '@/lib/currency/display'

interface CreateBookingButtonProps {
  isCreating: boolean
  error: string | null
  isFormValid: boolean
  validationMessage:
    | 'firstName'
    | 'lastName'
    | 'email'
    | 'emailFormat'
    | 'phone'
    | 'phoneFormat'
    | null
  amount?: number | string
  currency?: string
  onCreateBooking: () => void
  onBack: () => void
}

/**
 * Component for creating a booking and initializing payment
 */
export const CreateBookingButton: React.FC<CreateBookingButtonProps> = ({
  isCreating,
  error,
  isFormValid,
  validationMessage,
  amount,
  currency,
  onCreateBooking,
  onBack,
}) => {
  const t = useTranslations('payment.section.cta')
  const locale = useLocale()

  const parsedAmount = typeof amount === 'string' ? Number.parseFloat(amount) : amount
  const hasValidAmount = typeof parsedAmount === 'number' && Number.isFinite(parsedAmount)
  const formattedAmount =
    hasValidAmount && currency
      ? formatCurrency(parsedAmount, currency, locale)
      : null

  const validationMessageKey =
    validationMessage !== null ? `validation.${validationMessage}` : 'validation.default'

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!error && (
        <div className="rounded-2xl border border-border/70 bg-muted/30 px-4 py-3.5">
          <p className="text-muted-foreground text-sm leading-5">{t('summary')}</p>
          {formattedAmount && (
            <p className="text-foreground mt-1 text-base font-semibold tracking-tight tabular-nums sm:text-lg">
              {formattedAmount}
            </p>
          )}
          <p className="text-muted-foreground mt-1 text-xs leading-5">{t('secure')}</p>
        </div>
      )}

      {error ? (
        <div className="flex gap-3">
          <Button onClick={onBack} variant="outline" size="lg" className="w-1/2">
            {t('back')}
          </Button>
          <Button onClick={onCreateBooking} size="lg" className="w-1/2">
            {t('tryAgain')}
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <Button
            onClick={onCreateBooking}
            size="lg"
            className="w-full"
            disabled={isCreating || !isFormValid}
          >
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('creating')}
              </>
            ) : (
              t('continue')
            )}
          </Button>
          {!isFormValid && (
            <p className="text-muted-foreground min-h-5 text-sm leading-5">
              {t(validationMessageKey)}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
