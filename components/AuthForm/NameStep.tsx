'use client'

import React from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { otpNameSchema, OTPNamePayload } from './types'
import { UserPlus } from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { useTranslations } from 'next-intl'

interface NameStepProps {
  email: string
  onSubmit: (firstName: string, lastName: string) => Promise<void>
  isSubmitting: boolean
}

export default function NameStep({ email, onSubmit, isSubmitting }: NameStepProps) {
  const t = useTranslations('auth.otp')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPNamePayload>({
    resolver: zodResolver(otpNameSchema),
  })

  const handleFormSubmit: SubmitHandler<OTPNamePayload> = async data => {
    await onSubmit(data.firstName, data.lastName)
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
          <UserPlus className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-2 text-center">
        <h2 className="text-foreground text-2xl font-semibold">{t('completeProfileTitle')}</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t('completeProfileDescription')}
        </p>
      </div>

      <div className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">{t('fields.firstName')}</Label>
          <Input
            id="firstName"
            placeholder={t('placeholders.firstName')}
            autoComplete="given-name"
            autoFocus
            disabled={isSubmitting}
            {...register('firstName')}
            className={errors.firstName ? 'border-destructive focus-visible:ring-destructive' : ''}
          />
          {errors.firstName && (
            <p className="text-destructive text-sm">{errors.firstName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">{t('fields.lastName')}</Label>
          <Input
            id="lastName"
            placeholder={t('placeholders.lastName')}
            autoComplete="family-name"
            disabled={isSubmitting}
            {...register('lastName')}
            className={errors.lastName ? 'border-destructive focus-visible:ring-destructive' : ''}
          />
          {errors.lastName && <p className="text-destructive text-sm">{errors.lastName.message}</p>}
        </div>
      </div>

      <p className="text-muted-foreground text-sm">
        {t.rich('creatingAccountFor', {
          email: () => <span className="text-foreground font-semibold">{email}</span>,
        })}
      </p>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? t('creatingAccount') : t('createAccount')}
      </Button>
    </form>
  )
}
