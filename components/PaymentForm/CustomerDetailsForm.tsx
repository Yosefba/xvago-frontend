'use client'

import React from 'react'
import { CheckCircle2, Mail, Phone, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTranslations } from 'next-intl'

interface CustomerDetails {
  firstName: string
  lastName: string
  email: string
  phone: string
}

interface CustomerDetailsFormProps {
  customerDetails: CustomerDetails
  onInputChange: (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => void
  locked?: boolean
  onEdit?: () => void
}

type EditableField = keyof CustomerDetails

export const CustomerDetailsForm: React.FC<CustomerDetailsFormProps> = ({
  customerDetails,
  onInputChange,
  locked = false,
  onEdit,
}) => {
  const t = useTranslations('payment.customerDetails')
  const [touched, setTouched] = React.useState<Record<EditableField, boolean>>({
    firstName: false,
    lastName: false,
    email: false,
    phone: false,
  })

  const markTouched = (field: EditableField) => () => {
    setTouched(prev => ({
      ...prev,
      [field]: true,
    }))
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/
  const inputBoxClass =
    'peer h-16 rounded-2xl border-border/35 bg-input/55 px-4 pt-6 pb-2 text-base shadow-none transition-colors placeholder:text-transparent focus-visible:border-ring/60 focus-visible:ring-ring/30 dark:border-border/70 dark:bg-input/80 dark:focus-visible:border-ring/80 dark:focus-visible:ring-ring/40'
  const floatingLabelClass =
    'pointer-events-none absolute left-4 top-2 text-xs text-muted-foreground transition-all duration-150 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs'
  const getFieldError = (field: EditableField) => {
    if (!touched[field]) return null
    const value = customerDetails[field].trim()

    if (!value) {
      return t('validation.required')
    }

    if ((field === 'firstName' || field === 'lastName') && value.length < 2) {
      return t('validation.nameLength')
    }

    if (field === 'email' && !emailRegex.test(value)) {
      return t('validation.email')
    }

    if (field === 'phone' && !phoneRegex.test(value)) {
      return t('validation.phone')
    }

    return null
  }

  if (locked) {
    return (
      <section className="mb-4 border-b border-border/60 pb-6">
        <div className="pb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-foreground text-lg font-semibold">{t('title')}</h2>
            <CheckCircle2 className="text-primary h-5 w-5" />
          </div>
          <p className="text-muted-foreground text-sm">{t('locked.confirmed')}</p>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <User className="text-muted-foreground h-4 w-4" />
            <div>
              <p className="text-muted-foreground text-xs tracking-wide uppercase">
                {t('locked.nameLabel')}
              </p>
              <p className="text-foreground text-sm font-medium">
                {customerDetails.firstName} {customerDetails.lastName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Mail className="text-muted-foreground h-4 w-4" />
            <div>
              <p className="text-muted-foreground text-xs tracking-wide uppercase">
                {t('locked.emailLabel')}
              </p>
              <p className="text-foreground text-sm font-medium">{customerDetails.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="text-muted-foreground h-4 w-4" />
            <div>
              <p className="text-muted-foreground text-xs tracking-wide uppercase">
                {t('locked.phoneLabel')}
              </p>
              <p className="text-foreground text-sm font-medium">{customerDetails.phone}</p>
            </div>
          </div>

          {onEdit && (
            <Button variant="outline" size="lg" className="mt-2 w-full" onClick={onEdit}>
              {t('locked.changeDetails')}
            </Button>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="mb-4 border-b border-border/60 pb-6">
      <div className="pb-4">
        <h2 className="text-foreground text-lg font-semibold">{t('title')}</h2>
        <p className="text-muted-foreground text-sm">{t('subtitle')}</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="relative">
              <Input
                id="firstName"
                value={customerDetails.firstName}
                onChange={onInputChange('firstName')}
                onBlur={markTouched('firstName')}
                required
                autoComplete="given-name"
                aria-invalid={!!getFieldError('firstName')}
                placeholder=" "
                className={inputBoxClass}
              />
              <Label htmlFor="firstName" className={floatingLabelClass}>
                {t('fields.firstName')}
              </Label>
            </div>
            {getFieldError('firstName') && (
              <p className="text-destructive text-sm">{getFieldError('firstName')}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <div className="relative">
              <Input
                id="lastName"
                value={customerDetails.lastName}
                onChange={onInputChange('lastName')}
                onBlur={markTouched('lastName')}
                required
                autoComplete="family-name"
                aria-invalid={!!getFieldError('lastName')}
                placeholder=" "
                className={inputBoxClass}
              />
              <Label htmlFor="lastName" className={floatingLabelClass}>
                {t('fields.lastName')}
              </Label>
            </div>
            {getFieldError('lastName') && (
              <p className="text-destructive text-sm">{getFieldError('lastName')}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="relative">
            <Input
              id="email"
              type="email"
              value={customerDetails.email}
              onChange={onInputChange('email')}
              onBlur={markTouched('email')}
              required
              autoComplete="email"
              aria-invalid={!!getFieldError('email')}
              placeholder=" "
              className={inputBoxClass}
            />
            <Label htmlFor="email" className={floatingLabelClass}>
              {t('fields.email')}
            </Label>
          </div>
          {getFieldError('email') ? (
            <p className="text-destructive text-sm">{getFieldError('email')}</p>
          ) : (
            <p className="text-muted-foreground text-xs">{t('hints.email')}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="relative">
            <Input
              id="phone"
              type="tel"
              value={customerDetails.phone}
              onChange={onInputChange('phone')}
              onBlur={markTouched('phone')}
              required
              autoComplete="tel"
              inputMode="tel"
              aria-invalid={!!getFieldError('phone')}
              placeholder=" "
              className={inputBoxClass}
            />
            <Label htmlFor="phone" className={floatingLabelClass}>
              {t('fields.phone')}
            </Label>
          </div>
          {getFieldError('phone') ? (
            <p className="text-destructive text-sm">{getFieldError('phone')}</p>
          ) : (
            <p className="text-muted-foreground text-xs">{t('hints.phone')}</p>
          )}
        </div>
      </div>
    </section>
  )
}
