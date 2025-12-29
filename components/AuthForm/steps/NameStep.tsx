'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, UserPlus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type SubmitHandler, useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { type OTPNamePayload, otpNameSchema } from '../types'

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

  const handleFormSubmit: SubmitHandler<OTPNamePayload> = async (data) => {
    setIsSubmitting(true)
    try {
      await onSubmit(data.firstName, data.lastName)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
      {/* Icon */}
      <div className="flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
          <UserPlus className="h-5 w-5" />
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-2 text-center">
        <h2 className="text-foreground text-2xl font-semibold">
          {t('completeProfileTitle')}
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t('completeProfileDescription')}
        </p>
      </div>

      {/* Name Inputs */}
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">{t('fields.firstName')}</Label>
          <Input
            id="firstName"
            placeholder="John"
            autoComplete="given-name"
            autoFocus
            disabled={isSubmitting}
            {...register('firstName')}
            className={
              errors.firstName
                ? 'border-destructive focus-visible:ring-destructive'
                : ''
            }
          />
          {errors.firstName && (
            <p className="text-destructive text-sm">
              {errors.firstName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">{t('fields.lastName')}</Label>
          <Input
            id="lastName"
            placeholder="Doe"
            autoComplete="family-name"
            disabled={isSubmitting}
            {...register('lastName')}
            className={
              errors.lastName
                ? 'border-destructive focus-visible:ring-destructive'
                : ''
            }
          />
          {errors.lastName && (
            <p className="text-destructive text-sm">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      {/* Email Confirmation */}
      <p className="text-muted-foreground text-sm">
        {t.rich('creatingAccountFor', {
          email: () => (
            <span className="text-foreground font-semibold">{email}</span>
          ),
        })}
      </p>

      {/* Submit Button */}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isSubmitting ? t('creatingAccount') : t('createAccount')}
      </Button>
    </form>
  )
}
