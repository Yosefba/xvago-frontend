'use client'

import React from 'react'
import { CheckCircle2, Globe2, Mail, Phone, User } from 'lucide-react'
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
  nationality: string
  nationalityName?: string
}

interface CustomerDetailsFormProps {
  customerDetails: CustomerDetails
  onInputChange: (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => void
  onNationalityChange?: (countryCode: string, countryName: string) => void
  locked?: boolean
  onEdit?: () => void
}

export const CustomerDetailsForm: React.FC<CustomerDetailsFormProps> = ({
  customerDetails,
  onInputChange,
  locked = false,
  onEdit,
}) => {
  const t = useTranslations('payment.customerDetails')

  if (locked) {
    return (
      <Card className="bg-muted/40 mb-3 rounded-3xl border shadow-none sm:rounded-4xl">
        <CardHeader className="flex flex-row items-center gap-2 pb-4">
          <CardTitle className="text-foreground text-lg font-semibold">{t('title')}</CardTitle>
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
        </CardHeader>
        <CardContent className="space-y-4">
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

          {customerDetails.nationality && (
            <div className="flex items-center gap-3">
              <Globe2 className="text-muted-foreground h-4 w-4" />
              <div>
                <p className="text-muted-foreground text-xs tracking-wide uppercase">
                  {t('locked.countryLabel')}
                </p>
                <p className="text-foreground text-sm font-medium">
                  {customerDetails.nationalityName ||
                    customerDetails.nationality ||
                    t('locked.notSpecified')}
                </p>
              </div>
            </div>
          )}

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
    <Card className="bg-card mb-3 rounded-3xl border shadow-none sm:rounded-4xl">
      <CardHeader className="pb-4">
        <CardTitle className="text-foreground text-lg font-semibold">{t('title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="firstName">{t('fields.firstName')}</Label>
            <Input
              id="firstName"
              value={customerDetails.firstName}
              onChange={onInputChange('firstName')}
              required
              autoComplete="given-name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName">{t('fields.lastName')}</Label>
            <Input
              id="lastName"
              value={customerDetails.lastName}
              onChange={onInputChange('lastName')}
              required
              autoComplete="family-name"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">{t('fields.email')}</Label>
          <Input
            id="email"
            type="email"
            value={customerDetails.email}
            onChange={onInputChange('email')}
            required
            autoComplete="email"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">{t('fields.phone')}</Label>
          <Input
            id="phone"
            type="tel"
            value={customerDetails.phone}
            onChange={onInputChange('phone')}
            required
            autoComplete="tel"
          />
        </div>
      </CardContent>
    </Card>
  )
}
