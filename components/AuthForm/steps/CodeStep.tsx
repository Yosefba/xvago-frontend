'use client'

import { useEffect, useState } from 'react'

import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp'

import { useCountdown } from '../hooks/useCountdown'

interface CodeStepProps {
  email: string
  onSubmit: (code: string) => Promise<void>
  onResend: () => Promise<void>
  onBack: () => void
  attemptsLeft?: number
}

export function CodeStep({
  email,
  onSubmit,
  onResend,
  onBack,
  attemptsLeft = 3,
}: CodeStepProps) {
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
    <div className="space-y-6">
      {/* Back Button */}
      <div className="flex">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onBack}
          disabled={isSubmitting}
          className="h-9 w-9"
          aria-label={t('backToEmail')}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* Icon */}
      <div className="flex justify-center">
        <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-full">
          <Lock className="h-5 w-5" />
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-2 text-center">
        <h2 className="text-foreground text-2xl font-semibold">
          {t('checkEmailTitle')}
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t.rich('sentCodeTo', {
            email: () => (
              <span className="text-foreground font-semibold">{email}</span>
            ),
          })}
        </p>
      </div>

      {/* OTP Input */}
      <div className="flex justify-center">
        <InputOTP
          maxLength={6}
          value={value}
          onChange={setValue}
          disabled={isDisabled}
          autoFocus
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      {/* Verify Button */}
      <Button
        type="button"
        size="lg"
        className="w-full"
        onClick={() => handleSubmit(value)}
        disabled={isDisabled || value.length !== 6 || value === lastSubmittedCode}
      >
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isSubmitting ? t('verifying') : t('verifyCode')}
      </Button>

      {/* Attempts Warning */}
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

      {/* Resend Section */}
      <div className="flex flex-col items-center gap-1.5">
        {canResend ? (
          <Button
            type="button"
            variant="link"
            onClick={handleResend}
            disabled={isResending}
            className="text-primary px-0"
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
    </div>
  )
}
