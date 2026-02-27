'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { GoogleLogin } from '@react-oauth/google'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

import { type OTPEmailPayload, otpEmailSchema } from '../types'
import { useTheme } from 'next-themes'
import { AuthStepFrame } from './AuthStepFrame'

interface EmailStepProps {
  onSubmit: (email: string) => Promise<void>
  onGoogleSuccess: (credentialResponse: { credential?: string }) => Promise<void>
  onGoogleError: () => void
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
  const { resolvedTheme } = useTheme()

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
            className="h-14 rounded-xl border-border bg-background text-base shadow-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/35"
          />
          {errors.email && <p className="text-destructive text-sm leading-none">{errors.email.message}</p>}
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

            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={onGoogleError}
                shape="rectangular"
                size="large"
                width="100%"
                theme={resolvedTheme === 'dark' ? 'filled_black' : 'outline'}
              />
            </div>
          </>
        )}
      </form>
    </AuthStepFrame>
  )
}
