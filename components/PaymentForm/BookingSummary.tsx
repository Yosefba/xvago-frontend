'use client'

import React, { useMemo } from 'react'
import { Info } from 'lucide-react'
import { PrebookResponse } from '@/lib/api/bookings'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useTranslations, useLocale } from 'next-intl'

interface BookingSummaryProps {
  prebookData: PrebookResponse
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({ prebookData }) => {
  const t = useTranslations('payment.bookingSummary')
  const locale = useLocale()
  const taxes = prebookData.rate.taxesNotIncluded || []
  const freeCancellation = prebookData.cancellation.freeCancellationBefore
  const formattedFreeCancellation = useMemo(() => {
    if (!freeCancellation) return ''
    return new Date(freeCancellation).toLocaleString(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timeZoneName: 'shortGeneric',
    })
  }, [freeCancellation, locale])

  return (
    <Card className="border-border/60 bg-muted/40 mt-3">
      <CardHeader className="pb-3">
        <CardTitle className="text-muted-foreground text-xs font-semibold tracking-[0.08em] uppercase">
          {t('title')}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 text-sm">
        <div className="text-muted-foreground flex items-center justify-between">
          <span>{t('room')}</span>
          <span className="text-foreground font-medium">{prebookData.rate.roomName}</span>
        </div>

        <div className="text-muted-foreground flex items-center justify-between">
          <span>{t('mealPlan')}</span>
          <span className="text-foreground font-medium">{prebookData.rate.meal}</span>
        </div>

        <div className="border-border/60 text-foreground flex items-center justify-between border-t pt-3 text-base font-semibold">
          <span>{t('paymentTotal')}</span>
          <span>
            {prebookData.rate.currency} {prebookData.rate.amount}
          </span>
        </div>

        {taxes.length > 0 && (
          <div className="border-border/60 bg-card/60 rounded-lg border p-3">
            <div className="text-muted-foreground mb-2 flex items-center gap-2 text-sm font-medium">
              <Info className="h-4 w-4" />
              <span>{t('payOnArrivalTitle')}</span>
            </div>
            <div className="space-y-2 text-sm">
              {taxes.map((tax, index) => (
                <div key={`${tax.name}-${index}`} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{tax.name}</span>
                  <span className="text-foreground font-medium">
                    {tax.currency} {tax.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {freeCancellation && (
          <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-50">
            <AlertTitle className="font-semibold">{t('freeCancellationTitle')}</AlertTitle>
            <AlertDescription className="text-sm">
              {t('freeCancellationUntil', { date: formattedFreeCancellation })}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
