'use client'

import { ChangeEvent } from 'react'
import { CheckCircle2, Mail, Phone, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export type CustomerInfo = {
  firstName: string
  lastName: string
  email: string
  emailConfirm: string
  phone: string
}

export interface CustomerInfoFormProps {
  info: CustomerInfo
  fieldErrors: Partial<CustomerInfo>
  touchedFields: Set<keyof CustomerInfo>
  isLoading: boolean
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  onBlur: (field: keyof CustomerInfo) => void
}

/**
 * CustomerInfoForm displays customer information input fields.
 * This component is separated so it can be shown immediately,
 * even while the Stripe payment form is loading.
 */
export function CustomerInfoForm({
  info,
  fieldErrors,
  touchedFields,
  isLoading,
  onChange,
  onBlur,
}: CustomerInfoFormProps) {
  const renderHelperText = (field: keyof CustomerInfo, fallback = ' ') => {
    const hasError = touchedFields.has(field) && !!fieldErrors[field]
    const message = touchedFields.has(field) ? fieldErrors[field] || fallback : fallback
    return (
      <p
        className={cn(
          'min-h-[18px] text-xs leading-relaxed',
          hasError ? 'text-destructive' : 'text-muted-foreground'
        )}
        aria-live="polite"
        role={hasError ? 'alert' : undefined}
      >
        {message}
      </p>
    )
  }

  return (
    <div className="bg-card text-card-foreground rounded-2xl border shadow-sm">
      <div className="px-5 pt-5 pb-3 sm:px-6">
        <h2 className="text-lg leading-tight font-semibold">Customer Information</h2>
      </div>

      <div className="grid gap-4 px-5 pb-5 sm:px-6">
        {/* First Name */}
        <div className="space-y-1.5">
          <Label htmlFor="firstName" className="text-sm font-medium">
            First Name
          </Label>
          <div className="relative">
            <User
              className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              id="firstName"
              name="firstName"
              value={info.firstName}
              onChange={onChange}
              onBlur={() => onBlur('firstName')}
              autoComplete="given-name"
              required
              disabled={isLoading}
              className="pl-9"
              aria-invalid={touchedFields.has('firstName') && !!fieldErrors.firstName}
            />
          </div>
          {renderHelperText('firstName')}
        </div>

        {/* Last Name */}
        <div className="space-y-1.5">
          <Label htmlFor="lastName" className="text-sm font-medium">
            Last Name
          </Label>
          <div className="relative">
            <User
              className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              id="lastName"
              name="lastName"
              value={info.lastName}
              onChange={onChange}
              onBlur={() => onBlur('lastName')}
              autoComplete="family-name"
              required
              disabled={isLoading}
              className="pl-9"
              aria-invalid={touchedFields.has('lastName') && !!fieldErrors.lastName}
            />
          </div>
          {renderHelperText('lastName')}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-sm font-medium">
            Email Address
          </Label>
          <div className="relative">
            <Mail
              className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              id="email"
              name="email"
              type="email"
              value={info.email}
              onChange={onChange}
              onBlur={() => onBlur('email')}
              autoComplete="email"
              required
              disabled={isLoading}
              className="pl-9"
              aria-invalid={touchedFields.has('email') && !!fieldErrors.email}
            />
          </div>
          {renderHelperText('email')}
        </div>

        {/* Confirm Email */}
        <div className="space-y-1.5">
          <Label htmlFor="emailConfirm" className="text-sm font-medium">
            Confirm Email
          </Label>
          <div className="relative">
            <Mail
              className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              id="emailConfirm"
              name="emailConfirm"
              type="email"
              value={info.emailConfirm}
              onChange={onChange}
              onBlur={() => onBlur('emailConfirm')}
              autoComplete="email"
              required
              disabled={isLoading}
              className="pr-10 pl-9"
              aria-invalid={touchedFields.has('emailConfirm') && !!fieldErrors.emailConfirm}
            />
            {info.email && info.emailConfirm && info.email === info.emailConfirm && (
              <CheckCircle2
                className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-emerald-500"
                aria-hidden="true"
              />
            )}
          </div>
          {renderHelperText('emailConfirm')}
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <Label htmlFor="phone" className="text-sm font-medium">
            Phone Number
          </Label>
          <div className="relative">
            <Phone
              className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              id="phone"
              name="phone"
              type="tel"
              value={info.phone}
              onChange={onChange}
              onBlur={() => onBlur('phone')}
              autoComplete="tel"
              required
              disabled={isLoading}
              placeholder="+1 (555) 123-4567"
              className="pl-9"
              aria-invalid={touchedFields.has('phone') && !!fieldErrors.phone}
            />
          </div>
          {renderHelperText('phone', 'Include country code (e.g., +1)')}
        </div>
      </div>
    </div>
  )
}
