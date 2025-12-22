'use client'

import React, { useState, useEffect } from 'react'
import { useForm, SubmitHandler, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { otpCodeSchema, OTPCodePayload } from './types'
import OTPInput from './OTPInput'
import { ArrowLeft, AlertCircle, Lock } from 'lucide-react'
import { Button } from '../ui/button'
import { Alert, AlertDescription } from '../ui/alert'
import { useTranslations } from 'next-intl'

interface CodeStepProps {
  email: string
  onSubmit: (code: string) => Promise<void>
  onResend: () => Promise<void>
  onBack: () => void
  isSubmitting: boolean
  attemptsLeft?: number
}

export default function CodeStep({
  email,
  onSubmit,
  onResend,
  onBack,
  isSubmitting,
  attemptsLeft = 3,
}: CodeStepProps) {
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [lastSubmittedCode, setLastSubmittedCode] = useState('')
  const t = useTranslations('auth.otp')

  const {
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm<OTPCodePayload>({
    resolver: zodResolver(otpCodeSchema),
    defaultValues: { code: '' },
  })

  const codeValue = watch('code')

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [countdown])

  const handleFormSubmit: SubmitHandler<OTPCodePayload> = async data => {
    const submittedCode = data.code
    setLastSubmittedCode(submittedCode)
    try {
      await onSubmit(submittedCode)
    } catch (error) {
      // Clear the OTP input on error for better UX
      setValue('code', '', { shouldValidate: false })
      // Reset lastSubmittedCode so the user can resubmit
      setLastSubmittedCode('')
      throw error
    }
  }

  const handleResend = async () => {
    setIsResending(true)
    try {
      await onResend()
      // Clear the input and reset state when a new code is sent
      setValue('code', '', { shouldValidate: false })
      setLastSubmittedCode('')
      setCountdown(60)
      setCanResend(false)
    } catch (error) {
      // If resend fails, allow trying again
      setCanResend(true)
      throw error
    } finally {
      setIsResending(false)
    }
  }

  // Auto-submit when code is complete (only if not already submitting and code is different from last submitted)
  useEffect(() => {
    if (
      codeValue.length === 6 &&
      !errors.code &&
      !isSubmitting &&
      codeValue !== lastSubmittedCode
    ) {
      handleSubmit(handleFormSubmit)()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeValue, errors.code, isSubmitting, lastSubmittedCode])

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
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

      <div className="flex justify-center">
        <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-full">
          <Lock className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-2 text-center">
        <h2 className="text-foreground text-2xl font-semibold">{t('checkEmailTitle')}</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t.rich('sentCodeTo', {
            email: () => <span className="text-foreground font-semibold">{email}</span>,
          })}
        </p>
      </div>

      <div className="space-y-3">
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <OTPInput
              value={field.value}
              onChange={field.onChange}
              disabled={isSubmitting || attemptsLeft === 0}
              error={!!errors.code}
            />
          )}
        />
        {errors.code && (
          <p className="text-destructive text-center text-sm">{errors.code.message}</p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting || codeValue.length !== 6 || codeValue === lastSubmittedCode}
      >
        {isSubmitting ? t('verifying') : t('verifyCode')}
      </Button>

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

      <div className="flex flex-col items-center gap-1.5">
        {canResend ? (
          <Button
            type="button"
            variant="link"
            onClick={handleResend}
            disabled={isResending}
            className="text-primary px-0"
          >
            {isResending ? t('sending') : t('resendCode')}
          </Button>
        ) : (
          <p className="text-muted-foreground text-sm">{t('resendIn', { seconds: countdown })}</p>
        )}

        <p className="text-muted-foreground text-xs">{t('spamReminder')}</p>
      </div>
    </form>
  )
}
