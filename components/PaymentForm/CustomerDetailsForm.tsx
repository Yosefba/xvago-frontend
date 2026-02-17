'use client'

import React from 'react'
import { CheckCircle2, Mail, Phone, User } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
      <Card className="bg-card mb-4 rounded-3xl border border-border/70 shadow-sm sm:rounded-4xl">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <CardTitle className="text-foreground text-lg font-semibold">{t('title')}</CardTitle>
            <CheckCircle2 className="text-primary h-5 w-5" />
          </div>
          <p className="text-muted-foreground text-sm">{t('locked.confirmed')}</p>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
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
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card mb-4 rounded-3xl border border-border/70 shadow-sm sm:rounded-4xl">
      <CardHeader className="pb-4">
        <CardTitle className="text-foreground text-lg font-semibold">{t('title')}</CardTitle>
        <p className="text-muted-foreground text-sm">{t('subtitle')}</p>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="firstName">{t('fields.firstName')}</Label>
            <Input
              id="firstName"
              value={customerDetails.firstName}
              onChange={onInputChange('firstName')}
              onBlur={markTouched('firstName')}
              required
              autoComplete="given-name"
              aria-invalid={!!getFieldError('firstName')}
            />
            {getFieldError('firstName') && (
              <p className="text-sm text-red-600">{getFieldError('firstName')}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName">{t('fields.lastName')}</Label>
            <Input
              id="lastName"
              value={customerDetails.lastName}
              onChange={onInputChange('lastName')}
              onBlur={markTouched('lastName')}
              required
              autoComplete="family-name"
              aria-invalid={!!getFieldError('lastName')}
            />
            {getFieldError('lastName') && <p className="text-sm text-red-600">{getFieldError('lastName')}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">{t('fields.email')}</Label>
          <Input
            id="email"
            type="email"
            value={customerDetails.email}
            onChange={onInputChange('email')}
            onBlur={markTouched('email')}
            required
            autoComplete="email"
            aria-invalid={!!getFieldError('email')}
          />
          {getFieldError('email') ? (
            <p className="text-sm text-red-600">{getFieldError('email')}</p>
          ) : (
            <p className="text-muted-foreground text-xs">{t('hints.email')}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">{t('fields.phone')}</Label>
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
          />
          {getFieldError('phone') ? (
            <p className="text-sm text-red-600">{getFieldError('phone')}</p>
          ) : (
            <p className="text-muted-foreground text-xs">{t('hints.phone')}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
