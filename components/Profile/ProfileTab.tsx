'use client'

import React from 'react'
import { UseFormRegister, FieldErrors } from 'react-hook-form'
import { useAuth } from '@/contexts/authContext'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User, Phone, Mail, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

export interface ProfileFormData {
  firstName: string
  lastName: string
  phone?: string
}

interface ProfileTabProps {
  register: UseFormRegister<ProfileFormData>
  errors: FieldErrors<ProfileFormData>
  loading: boolean
  error: string | null
  success: boolean
  onClearError: () => void
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  register,
  errors,
  loading,
  error,
  success,
  onClearError,
}) => {
  const { user } = useAuth()
  const t = useTranslations()

  return (
    <div className="text-foreground flex flex-col gap-4 text-base leading-relaxed">
      {error && (
        <Alert variant="destructive" className="relative">
          <AlertDescription>{error}</AlertDescription>
          <button
            type="button"
            onClick={onClearError}
            className="ring-offset-background focus:ring-ring absolute top-2 right-2 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-none"
          >
            <X className="h-4 w-4" />
          </button>
        </Alert>
      )}

      {success && (
        <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
          <AlertDescription>{t('settings.profileUpdated')}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">
          {t('settings.firstName')} <span className="text-destructive">*</span>
        </Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <User className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              {...register('firstName')}
              className="pl-9"
              disabled={loading}
              aria-invalid={!!errors.firstName}
            />
          </div>
          {errors.firstName && (
            <p className="text-destructive mt-1 text-sm">{errors.firstName.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">
          {t('settings.lastName')} <span className="text-destructive">*</span>
        </Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <User className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              {...register('lastName')}
              className="pl-9"
              disabled={loading}
              aria-invalid={!!errors.lastName}
            />
          </div>
          {errors.lastName && (
            <p className="text-destructive mt-1 text-sm">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">{t('settings.phoneNumber')}</Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <Phone className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              {...register('phone')}
              className="pl-9"
              placeholder="+1234567890"
              disabled={loading}
              aria-invalid={!!errors.phone}
            />
          </div>
          {errors.phone && <p className="text-destructive mt-1 text-sm">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">{t('settings.email')}</Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <Mail className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input value={user?.email || ''} className="pl-9" disabled readOnly />
          </div>
        </div>
      </div>
    </div>
  )
}
