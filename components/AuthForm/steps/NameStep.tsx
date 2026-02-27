'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Mail } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type SubmitHandler, useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { type OTPNamePayload, otpNameSchema } from '../types'
import { AuthStepFrame } from './AuthStepFrame'

interface NameStepProps {
  email: string
  onSubmit: (firstName: string, lastName: string) => Promise<void>
}

export function NameStep({ email, onSubmit }: NameStepProps) {
  const t = useTranslations('auth.otp')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPNamePayload>({
    resolver: zodResolver(otpNameSchema),
  })

  const handleFormSubmit: SubmitHandler<OTPNamePayload> = async data => {
    setIsSubmitting(true)
    try {
      await onSubmit(data.firstName, data.lastName)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthStepFrame
      step={3}
      title={t('completeProfileTitle')}
      description={t('completeProfileDescription')}
      stepLabel={t('stepLabel', { step: 3, total: 3 })}
      progressLabel={t('progressLabel')}
      contextBadge={
        <div className="bg-primary/10 text-primary inline-flex w-full items-center gap-2 rounded-full border border-primary/25 px-4 py-2 font-medium">
          <Mail className="h-4 w-4 shrink-0" />
          <span className="min-w-0 truncate text-sm">{email}</span>
        </div>
      }
    >
      <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="grid gap-4">
          <div className="space-y-2.5">
            <Label htmlFor="firstName" className="text-muted-foreground text-sm font-medium">
              {t('fields.firstName')}
            </Label>
            <Input
              id="firstName"
              placeholder="John"
              autoComplete="given-name"
              autoFocus
              disabled={isSubmitting}
              {...register('firstName')}
              className="h-14 rounded-xl border-border bg-background text-base shadow-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/35"
            />
            {errors.firstName && (
              <p className="text-destructive text-sm leading-none">{errors.firstName.message}</p>
            )}
          </div>

          <div className="space-y-2.5">
            <Label htmlFor="lastName" className="text-muted-foreground text-sm font-medium">
              {t('fields.lastName')}
            </Label>
            <Input
              id="lastName"
              placeholder="Doe"
              autoComplete="family-name"
              disabled={isSubmitting}
              {...register('lastName')}
              className="h-14 rounded-xl border-border bg-background text-base shadow-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/35"
            />
            {errors.lastName && (
              <p className="text-destructive text-sm leading-none">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full rounded-lg px-8 text-base font-medium"
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? t('creatingAccount') : t('createAccount')}
          </Button>
        </div>
      </form>
    </AuthStepFrame>
  )
}
