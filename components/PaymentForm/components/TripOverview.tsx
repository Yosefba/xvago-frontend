'use client'

import React, { useMemo, useState, useEffect } from 'react'
import { 
  Building2, 
  Calendar, 
  Clock, 
  MapPin, 
  Star, 
  User, 
  Utensils, 
  CreditCard 
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { PrebookResponse, PrebookInfoResponse } from '@/lib/api/bookings'
import { useTranslations, useLocale } from 'next-intl'
import { cn } from '@/lib/utils'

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
      weekday: 'short'
    })

    return {
      checkIn: formatter.format(checkIn),
      checkOut: formatter.format(checkOut),
      nights
    }
  }, [hotelInfo, locale])

  // Count total guests
  const guestCount = useMemo(() => {
    if (!hotelInfo?.metadata?.guests) return null
    return hotelInfo.metadata.guests.reduce((acc, room) => {
      return acc + room.adults + room.children.length
    }, 0)
  }, [hotelInfo])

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
    <div className="sticky top-24 space-y-4">
      {/* Session Timer (if active) */}
      {timeLeft && (
        <div className="bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium">
          <Clock className="h-4 w-4" />
          <span>{t('rateExpiresIn', { time: timeLeft })}</span>
        </div>
      )}

      <Card className="rounded-2xl border-none shadow-lg overflow-hidden">
        {/* Hotel Image Hero */}
        <div className="relative h-48 w-full">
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
          <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h2 className="text-lg font-bold leading-tight line-clamp-2 shadow-sm">
              {hotelInfo.hotel.name}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: Math.round(hotelInfo.hotel.starRating) }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-current" />
                ))}
              </div>
              <span className="text-xs opacity-90 truncate max-w-[200px]">
                {hotelInfo.hotel.address}
              </span>
            </div>
          </div>
        </div>

        <CardContent className="p-5 space-y-6">
          {/* Trip Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                {t('dates')}
              </span>
              <div className="flex items-start gap-2">
                <Calendar className="text-primary h-4 w-4 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold">{dates?.checkIn}</p>
                  <p className="text-xs text-muted-foreground">to {dates?.checkOut}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                {t('details')}
              </span>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="text-primary h-4 w-4" />
                  <span className="font-semibold">{dates?.nights} Nights</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="text-primary h-4 w-4" />
                  <span className="font-semibold">{guestCount} Guests</span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Rate Loaded State */}
          {prebookData ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-muted-foreground text-xs">{t('roomType')}</span>
                    <p className="text-sm font-medium leading-tight">{prebookData.rate.roomName}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-2 rounded-md">
                  <Utensils className="h-4 w-4" />
                  <span>{prebookData.rate.meal}</span>
                </div>
              </div>

              <Separator />

              {/* Price Section */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-base font-semibold">{t('total')}</span>
                  <div className="text-right">
                    <span className="text-sm font-medium text-muted-foreground mr-1">
                      {prebookData.rate.currency}
                    </span>
                    <span className="text-2xl font-bold tracking-tight">
                      {prebookData.rate.amount}
                    </span>
                  </div>
                </div>
                
                {prebookData.rate.taxesNotIncluded?.length > 0 && (
                  <div className="space-y-1 mt-2">
                     <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-500 font-medium">
                        <CreditCard className="h-3 w-3" />
                        {t('payAtProperty')}
                     </div>
                     {prebookData.rate.taxesNotIncluded.map((tax, i) => (
                       <div key={i} className="flex justify-between text-xs text-muted-foreground pl-4.5">
                         <span>{tax.name}</span>
                         <span>{tax.currency} {tax.amount}</span>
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
               <div className="flex justify-between items-center">
                 <Skeleton className="h-6 w-20" />
                 <Skeleton className="h-8 w-32" />
               </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function TripOverviewSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-48 w-full rounded-2xl" />
      <div className="p-4 space-y-4">
        <div className="flex justify-between">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  )
}
