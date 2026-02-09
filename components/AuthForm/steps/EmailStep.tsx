'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Mail } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { GoogleLogin } from '@react-oauth/google'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

import { type OTPEmailPayload, otpEmailSchema } from '../types'
import { useTheme } from 'next-themes'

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
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
      {/* Icon */}
      <div className="flex justify-center">
        <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-full">
          <Mail className="h-5 w-5" />
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-2 text-center">
        <h2 className="text-foreground text-2xl font-semibold">{t('welcomeTitle')}</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">{t('welcomeDescription')}</p>
      </div>

      {/* Email Input */}
      <div className="space-y-2">
        <Label htmlFor="email">{t('fields.email')}</Label>
        <Input
          id="email"
          type="email"
          placeholder={t('placeholders.email')}
          autoComplete="email"
          autoFocus
          disabled={isSubmitting}
          {...register('email')}
          className={errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}
        />
        {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
      </div>

      {/* Submit Button */}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isSubmitting ? t('sending') : t('continue')}
      </Button>

      {/* Terms Notice */}
      <p className="text-muted-foreground text-center text-xs">{t('termsNotice')}</p>

      {enableGoogleAuth && (
        <>
          {/* Divider */}
          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-muted-foreground text-xs font-medium tracking-[0.08em] uppercase">
              {t('orDivider')}
            </span>
            <Separator className="flex-1" />
          </div>

          {/* Google OAuth */}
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
  )
}
