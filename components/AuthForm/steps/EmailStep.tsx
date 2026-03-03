'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { useGoogleLogin } from '@react-oauth/google'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

import { type OTPEmailPayload, otpEmailSchema } from '../types'
import { AuthStepFrame } from './AuthStepFrame'

type GoogleAuthErrorType = 'popup_failed_to_open' | 'popup_closed' | 'oauth_error' | 'unknown'
type GoogleCodeResponse = { code?: string }

interface EmailStepProps {
  onSubmit: (email: string) => Promise<void>
  onGoogleSuccess: (codeResponse: GoogleCodeResponse) => Promise<void>
  onGoogleError: (errorType?: GoogleAuthErrorType) => void
  enableGoogleAuth?: boolean
}

export function EmailStep({
  onSubmit,
  onGoogleSuccess,
  onGoogleError,
  enableGoogleAuth = true,
}: EmailStepProps) {
  const t = useTranslations('auth.otp')
  const tAuth = useTranslations('auth')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPEmailPayload>({
    resolver: zodResolver(otpEmailSchema),
  })

  const handleFormSubmit: SubmitHandler<OTPEmailPayload> = async data => {
    setIsSubmitting(true)
    try {
      await onSubmit(data.email)
    } finally {
      setIsSubmitting(false)
    }
  }

  const loginWithGoogle = useGoogleLogin({
    flow: 'auth-code',
    select_account: true,
    scope: 'openid email profile',
    onSuccess: codeResponse => {
      void onGoogleSuccess(codeResponse).finally(() => {
        setIsGoogleSubmitting(false)
      })
    },
    onError: () => {
      setIsGoogleSubmitting(false)
      onGoogleError('oauth_error')
    },
    onNonOAuthError: nonOAuthError => {
      setIsGoogleSubmitting(false)
      onGoogleError(nonOAuthError.type)
    },
  })

  const handleGoogleLogin = () => {
    if (isGoogleSubmitting) {
      return
    }

    setIsGoogleSubmitting(true)
    try {
      loginWithGoogle()
    } catch {
      setIsGoogleSubmitting(false)
      onGoogleError('unknown')
    }
  }

  return (
    <AuthStepFrame
      step={1}
      title={tAuth('signIn')}
      description={t('welcomeDescription')}
      stepLabel={t('stepLabel', { step: 1, total: 3 })}
      progressLabel={t('progressLabel')}
    >
      <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="space-y-2.5">
          <Label htmlFor="email" className="text-muted-foreground text-sm font-medium">
            {t('fields.email')}
          </Label>
          <Input
            id="email"
            type="email"
            placeholder={t('placeholders.email')}
            autoComplete="email"
            autoFocus
            disabled={isSubmitting}
            {...register('email')}
            className="border-border bg-background placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/35 h-14 rounded-xl text-base shadow-none"
          />
          {errors.email && (
            <p className="text-destructive text-sm leading-none">{errors.email.message}</p>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-11 w-full rounded-lg px-8 text-base font-medium"
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? t('sending') : t('continue')}
          </Button>
        </div>

        {enableGoogleAuth && (
          <>
            <div className="flex items-center gap-3 pt-1">
              <Separator className="flex-1" />
              <span className="text-muted-foreground text-xs font-medium tracking-[0.08em] uppercase">
                {t('orDivider')}
              </span>
              <Separator className="flex-1" />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isGoogleSubmitting || isSubmitting}
                className="border-border/90 bg-background hover:bg-muted/35 focus-visible:ring-ring/60 relative flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border px-6 transition-colors outline-none focus-visible:ring-2"
              >
                <Image
                  src="/google_buttn.svg"
                  alt="Google"
                  width={18}
                  height={18}
                  className="h-[18px] w-[18px] shrink-0"
                />
                <span className="text-foreground text-[15px] font-medium">
                  {t('continueWithGoogle')}
                </span>
                {isGoogleSubmitting && (
                  <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
                )}
              </button>
            </div>
          </>
        )}
      </form>
    </AuthStepFrame>
  )
}
