'use client'

import React, { useMemo, useState, useEffect } from 'react'
import { Building2, Clock, Utensils, CreditCard } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { NotoEmoji } from '@/components/ui/NotoEmoji'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { PrebookResponse, PrebookInfoResponse } from '@/lib/api/bookings'
import { useTranslations, useLocale } from 'next-intl'
import { formatCurrencyAmount } from '@/lib/currency/display'

interface TripOverviewProps {
  hotelInfo: PrebookInfoResponse | null
  prebookData: PrebookResponse | null
  isLoading: boolean
}

export const TripOverview: React.FC<TripOverviewProps> = ({
  hotelInfo,
  prebookData,
  isLoading,
}) => {
  const t = useTranslations('payment.tripOverview')
  const locale = useLocale()
  const formattedTotal =
    prebookData?.rate.currency && prebookData?.rate.amount
      ? formatCurrencyAmount(prebookData.rate.amount, prebookData.rate.currency, locale, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })
      : null

  // Format dates
  const dates = useMemo(() => {
    if (!hotelInfo?.metadata) return null

    // We assume dates are in YYYY-MM-DD
    const checkIn = new Date(hotelInfo.metadata.checkIn)
    const checkOut = new Date(hotelInfo.metadata.checkOut)

    // Calculate nights if not provided directly
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))

    const formatter = new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
    })

    return {
      checkIn: formatter.format(checkIn),
      checkOut: formatter.format(checkOut),
      nights,
    }
  }, [hotelInfo, locale])

  // Guest summary string
  const guestSummary = useMemo(() => {
    if (!hotelInfo?.metadata?.guests) return null
    const adults = hotelInfo.metadata.guests.reduce((acc, room) => acc + room.adults, 0)
    const children = hotelInfo.metadata.guests.reduce((acc, room) => acc + room.children.length, 0)

    const parts = []
    if (adults > 0) parts.push(t('adult', { count: adults }))
    if (children > 0) parts.push(t('child', { count: children }))

    return parts.length > 0 ? parts.join(', ') : t('guest', { count: 0 })
  }, [hotelInfo, t])

  // Expiration Timer
  const [timeLeft, setTimeLeft] = useState<string | null>(null)

  useEffect(() => {
    if (!prebookData?.expiresAt) return

    const expiryTime = new Date(prebookData.expiresAt).getTime()

    const updateTimer = () => {
      const now = Date.now()
      const diff = expiryTime - now

      if (diff <= 0) {
        setTimeLeft('00:00')
        return
      }

      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [prebookData?.expiresAt])

  if (isLoading && !hotelInfo) {
    return <TripOverviewSkeleton />
  }

  if (!hotelInfo) return null

  return (
    <div className="sticky top-24 w-full">
      {/* Hero Image Section */}
      <div className="bg-muted relative h-56 w-full overflow-hidden sm:rounded-t-3xl">
        {hotelInfo.hotel.image ? (
          <img
            src={hotelInfo.hotel.image.replace('{size}', 'x500')}
            alt={hotelInfo.hotel.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="bg-muted flex h-full items-center justify-center">
            <Building2 className="text-muted-foreground h-12 w-12" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Glassmorphism Timer */}
        {timeLeft && (
          <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-all hover:bg-black/50">
            <Clock className="h-3.5 w-3.5" />
            <span className="tabular-nums">{timeLeft}</span>
          </div>
        )}
      </div>

      {/* Floating Drawer Content */}
      <div className="relative z-10 -mt-7 px-0 pb-4">
        <Card className="bg-card rounded-3xl border-0 shadow-none sm:rounded-4xl sm:border">
          <CardContent className="space-y-6 p-5">
            {/* Header: Name & Rating */}
            <div className="space-y-2">
              <h2 className="text-foreground text-xl leading-tight font-bold tracking-tight">
                {hotelInfo.hotel.name}
              </h2>
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center gap-0.5"
                  role="img"
                  aria-label={`${hotelInfo.hotel.starRating} stars`}
                >
                  {Array.from({ length: Math.round(hotelInfo.hotel.starRating) }).map((_, i) => (
                    <NotoEmoji key={i} emoji="⭐" size={14} />
                  ))}
                </div>
                <span className="text-muted-foreground line-clamp-1 text-xs">
                  {hotelInfo.hotel.address}
                </span>
              </div>
            </div>

            {/* Trip Details */}
            <div className="space-y-0">
              {/* Dates Section */}
              <div className="flex items-center justify-between py-3">
                <div className="space-y-1">
                  <p className="text-foreground text-sm font-semibold">{t('dates')}</p>
                  <p className="text-muted-foreground text-sm">
                    {dates ? `${dates.checkIn} – ${dates.checkOut}` : '—'}
                  </p>
                </div>
                {dates && (
                  <div className="bg-muted text-muted-foreground border-border/40 hover:bg-muted/80 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors">
                    {t('nights', { count: dates.nights })}
                  </div>
                )}
              </div>
              <Separator />
              {/* Guests Section */}
              <div className="py-3">
                <div className="space-y-1">
                  <p className="text-foreground text-sm font-semibold">{t('guests')}</p>
                  <p className="text-muted-foreground text-sm">{guestSummary ?? '—'}</p>
                </div>
              </div>
              <Separator />
              {/* Price & Room Info */}
              {prebookData ? (
                <div className="animate-in fade-in slide-in-from-bottom-2 space-y-4 py-3 duration-500">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="text-muted-foreground text-xs font-medium">
                        {t('roomType')}
                      </span>
                      <p className="text-foreground text-sm leading-tight font-medium">
                        {prebookData.rate.roomName}
                      </p>
                    </div>

                    {prebookData.rate.meal && (
                      <div className="bg-muted/50 text-muted-foreground flex items-center gap-2 rounded-md p-2 text-sm">
                        <Utensils className="h-4 w-4" />
                        <span>{prebookData.rate.meal}</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-primary/5 space-y-2 rounded-lg p-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-foreground text-sm font-semibold">{t('total')}</span>
                      <div className="text-right">
                        <span className="text-primary text-xl font-bold tracking-tight">
                          {formattedTotal ??
                            `${prebookData.rate.currency} ${prebookData.rate.amount}`}
                        </span>
                      </div>
                    </div>

                    {prebookData.rate.taxesNotIncluded?.length > 0 && (
                      <div className="border-primary/10 space-y-1 border-t pt-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-amber-600 uppercase dark:text-amber-500">
                          <CreditCard className="h-3 w-3" />
                          {t('payAtProperty')}
                        </div>
                        {prebookData.rate.taxesNotIncluded.map((tax, i) => (
                          <div
                            key={i}
                            className="text-muted-foreground flex justify-between pl-4.5 text-xs"
                          >
                            <span>{tax.name}</span>
                            <span>
                              {formatCurrencyAmount(tax.amount, tax.currency, locale, {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 2,
                              }) ?? `${tax.currency} ${tax.amount}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Loading Rate State */
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-8 w-32" />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function TripOverviewSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-48 w-full rounded-2xl" />
      <div className="space-y-4 p-4">
        <div className="flex justify-between">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  )
}
