'use client'

import { useEffect, useState } from 'react'

import { AlertCircle, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'

import { useCountdown } from '../hooks/useCountdown'
import { AuthStepFrame } from './AuthStepFrame'

interface CodeStepProps {
  email: string
  onSubmit: (code: string) => Promise<void>
  onResend: () => Promise<void>
  onBack: () => void
  attemptsLeft?: number
}

export function CodeStep({ email, onSubmit, onResend, onBack, attemptsLeft = 3 }: CodeStepProps) {
  const t = useTranslations('auth.otp')
  const [value, setValue] = useState('')
  const [lastSubmittedCode, setLastSubmittedCode] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const { countdown, canResend, reset: resetCountdown } = useCountdown()

  const handleSubmit = async (code: string) => {
    if (isSubmitting || code.length !== 6 || code === lastSubmittedCode) {
      return
    }

    setIsSubmitting(true)
    setLastSubmittedCode(code)

    try {
      await onSubmit(code)
    } catch {
      // Clear input on error
      setValue('')
      setLastSubmittedCode('')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResend = async () => {
    setIsResending(true)
    try {
      await onResend()
      setValue('')
      setLastSubmittedCode('')
      resetCountdown()
    } finally {
      setIsResending(false)
    }
  }

  // Auto-submit when 6 digits entered
  useEffect(() => {
    if (value.length === 6 && !isSubmitting && value !== lastSubmittedCode) {
      handleSubmit(value)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isSubmitting, lastSubmittedCode])

  const isDisabled = isSubmitting || attemptsLeft === 0

  return (
    <AuthStepFrame
      step={2}
      title={t('checkEmailTitle')}
      description={t.rich('sentCodeTo', {
        email: () => <span className="text-foreground break-all font-semibold">{email}</span>,
      })}
      stepLabel={t('stepLabel', { step: 2, total: 3 })}
      progressLabel={t('progressLabel')}
    >
      <div className="space-y-5">
        <div>
          <InputOTP
            maxLength={6}
            value={value}
            onChange={setValue}
            disabled={isDisabled}
            autoFocus
            containerClassName="w-full justify-center gap-1.5 sm:gap-2"
          >
            {Array.from({ length: 6 }, (_, slotIndex) => (
              <InputOTPGroup key={slotIndex}>
                <InputOTPSlot
                  index={slotIndex}
                  className="h-11 w-11 rounded-xl border border-border bg-background text-[22px] first:rounded-xl first:border last:rounded-xl sm:h-[52px] sm:w-[52px] sm:text-[24px]"
                />
              </InputOTPGroup>
            ))}
          </InputOTP>
        </div>

        {attemptsLeft < 3 && (
          <Alert
            variant={attemptsLeft === 0 ? 'destructive' : 'default'}
            className={
              attemptsLeft === 0
                ? 'border-destructive/40 bg-destructive/10 text-destructive'
                : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/60 dark:text-amber-100'
            }
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {attemptsLeft > 0
                ? t('attemptsRemaining', { count: attemptsLeft })
                : t('attemptsMaxed')}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col items-center gap-1">
          {canResend ? (
            <Button
              type="button"
              variant="link"
              onClick={handleResend}
              disabled={isResending}
              className="text-primary h-auto px-0 text-base"
            >
              {isResending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isResending ? t('sending') : t('resendCode')}
            </Button>
          ) : (
            <p className="text-muted-foreground text-sm" aria-live="polite">
              {t('resendIn', { seconds: countdown })}
            </p>
          )}

          <p className="text-muted-foreground text-xs">{t('spamReminder')}</p>
        </div>

        <div className="flex flex-col-reverse gap-3 pt-1">
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            disabled={isSubmitting}
            className="text-primary hover:bg-primary/10 h-11 rounded-lg px-3 text-base font-medium"
            aria-label={t('backToEmail')}
          >
            {t('backToEmail')}
          </Button>
          <Button
            type="button"
            size="lg"
            className="h-11 w-full rounded-lg px-8 text-base font-medium"
            onClick={() => handleSubmit(value)}
            disabled={isDisabled || value.length !== 6 || value === lastSubmittedCode}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? t('verifying') : t('verifyCode')}
          </Button>
        </div>
      </div>
    </AuthStepFrame>
  )
}
