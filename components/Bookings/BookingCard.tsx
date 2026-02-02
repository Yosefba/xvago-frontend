'use client'

import { useState, useCallback, useMemo } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Booking, downloadVoucher } from '../../lib/api/bookings'
import { StatusBadge } from './StatusBadge'
import { CancellationButton } from './CancellationButton'
import {
  CalendarRange,
  Download,
  MapPin,
  Users,
  UtensilsCrossed,
  BedDouble,
  FileText,
  Repeat,
  ArrowRight
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/use-mobile'
import { useTranslations, useLocale } from 'next-intl'
import { useRouter } from '@/i18n/routing'

interface BookingCardProps {
  booking: Booking
  onUpdate: () => void
}

const variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

function formatDateRange(checkIn: string, checkOut: string, locale: string): string {
  if (!checkIn || !checkOut) return ''
  
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  const start = new Date(checkIn).toLocaleDateString(locale, options)
  const end = new Date(checkOut).toLocaleDateString(locale, { ...options, year: 'numeric' })
  
  return `${start} - ${end}`
}

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const [downloading, setDownloading] = useState(false)
  const [imageError, setImageError] = useState(false)
  const isMobile = useIsMobile()
  const t = useTranslations('bookings.card')
  const locale = useLocale()
  const router = useRouter()

  const handleDownloadReceipt = useCallback(async () => {
    try {
      setDownloading(true)
      const data = await downloadVoucher(booking.bookingReference)
      window.open(data.voucherUrl, '_blank')
    } catch (error) {
      console.error('Failed to download confirmation:', error)
      alert(t('downloadError'))
    } finally {
      setDownloading(false)
    }
  }, [booking.bookingReference, t])

  const handleBookAgain = () => {
     // Navigate to hotel page if ID exists, or search page
     if (booking.hotel.id) {
         router.push(`/hotels/${booking.hotel.id}`)
     } else {
         router.push(`/?search=${encodeURIComponent(booking.hotel.name)}`)
     }
  }

  const imageUrl = useMemo(
    () => booking.hotel.images?.[0]?.replace('{size}', 'x500') || '/placeholder.jpg',
    [booking.hotel.images]
  )
  
  const dateRange = formatDateRange(booking.checkIn, booking.checkOut, locale)

  const cardContent = (
    <div className="group relative overflow-hidden rounded-3xl bg-card border border-border/50 shadow-[0_4px_20px_rgba(0,0,0,0.05)] md:hover:shadow-xl md:hover:-translate-y-1 transition-all duration-300">
      <div className={cn("flex flex-col sm:flex-row bg-card", isMobile ? "" : "h-full")}>
        {/* Image Section - Large Thumbnail */}
        <div className="relative shrink-0 overflow-hidden sm:w-72">
          <div className="relative h-48 sm:h-full w-full bg-muted">
            <Image
              src={imageError ? '/placeholder.jpg' : imageUrl}
              alt={booking.hotel.name}
              onError={() => setImageError(true)}
              fill
              className="object-cover transition-transform duration-700 md:group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 300px"
              priority
            />
          </div>
          <div className="absolute top-4 left-4 z-10">
             <StatusBadge booking={booking} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent sm:hidden" />
          
           {/* Mobile Title Overlay */}
           {isMobile && (
             <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-xl font-bold truncate tracking-tight">{booking.hotel.name}</h3>
                <div className="flex items-center gap-1.5 mt-1">
                   <span className="font-mono text-xs bg-white/20 backdrop-blur-md px-1.5 py-0.5 rounded text-white/90">
                      {booking.bookingReference}
                   </span>
                </div>
             </div>
           )}
        </div>

        {/* Content Section */}
        <div className="flex flex-1 flex-col p-5 sm:p-6 min-w-0">
          
          {/* Header (Desktop) */}
          {!isMobile && (
            <div className="mb-4 flex justify-between items-start gap-4">
              <div className="min-w-0 flex-1">
                 <h3 className="text-xl font-bold text-foreground tracking-tight md:group-hover:text-primary transition-colors truncate">
                   {booking.hotel.name}
                 </h3>
                 <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                        <MapPin className="w-4 h-4 text-primary/70 shrink-0" />
                        <span className="truncate max-w-[300px]">{booking.hotel.address}</span>
                    </div>
                    <span className="text-border mx-1">|</span>
                    <span 
                        className="font-mono text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded cursor-copy hover:bg-muted/80 transition-colors" 
                        title={t('reference.label')}
                    >
                        {booking.bookingReference}
                    </span>
                 </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-bold text-foreground">
                  {booking.totalAmount}
                  <span className="text-sm font-medium text-muted-foreground ml-1">{booking.currency}</span>
                </div>
              </div>
            </div>
          )}

          {/* Key Info Grid */}
          <div className="grid grid-cols-2 gap-y-4 gap-x-6 py-4 border-y border-border/40 my-2">
             {/* Dates */}
             <div className="col-span-2 sm:col-span-1 flex items-start gap-3">
                 <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                    <CalendarRange className="w-5 h-5" />
                 </div>
                 <div>
                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-0.5">{t('dates')}</div>
                    <div className="font-semibold text-foreground text-sm">
                        {dateRange}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                        {t('nights', { count: booking.numberOfNights })}
                    </div>
                 </div>
             </div>

             {/* Guests & Room */}
             <div className="col-span-2 sm:col-span-1 flex items-start gap-3">
                 <div className="p-2 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0">
                    <BedDouble className="w-5 h-5" />
                 </div>
                 <div className="min-w-0">
                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-0.5">{t('details')}</div>
                    <div className="font-semibold text-foreground text-sm truncate" title={booking.room.name}>
                        {booking.room.name}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                       <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {t('guests', { count: booking.numberOfGuests })}
                       </span>
                       {booking.room.mealPlan && (
                           <>
                             <span>•</span>
                             <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400/90 font-medium truncate">
                                <UtensilsCrossed className="w-3 h-3" />
                                {booking.room.mealPlan}
                             </span>
                           </>
                       )}
                    </div>
                 </div>
             </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-auto pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
             
             {isMobile && (
                 <div className="flex justify-between items-center pb-2 border-b border-border/40 sm:border-none sm:pb-0">
                    <div className="text-sm text-muted-foreground">{t('total')}</div>
                    <div className="text-lg font-bold text-foreground">
                        {booking.totalAmount}
                        <span className="text-sm font-medium text-muted-foreground ml-1">{booking.currency}</span>
                    </div>
                 </div>
             )}

             <div className="flex gap-2 justify-end sm:ml-auto w-full sm:w-auto">
                 {/* Past Booking: Book Again */}
                 {(booking.isPast || booking.status === 'completed' || booking.status === 'cancelled') ? (
                    <Button 
                        variant="default" 
                        size="sm"
                        onClick={handleBookAgain}
                        className="w-full sm:w-auto gap-2 bg-primary/90 hover:bg-primary shadow-sm"
                    >
                        <Repeat className="w-4 h-4" />
                        {t('bookAgain')}
                    </Button>
                 ) : (
                    /* Upcoming/Current */
                    <>
                       {booking.actions.canDownloadConfirmation && (
                           <Button
                              variant="outline"
                              size="sm"
                              onClick={handleDownloadReceipt}
                              disabled={downloading}
                              className="flex-1 sm:flex-none gap-2"
                           >
                              <Download className={cn("w-4 h-4", downloading && "animate-pulse")} />
                              {isMobile ? t('voucher') : t('viewVoucher')}
                           </Button>
                       )}
                       
                       {/* If not past/cancelled, maybe show Manage/Cancel */}
                       {booking.actions.canCancel && (
                           <div className="flex-1 sm:flex-none">
                              <CancellationButton booking={booking} onSuccess={onUpdate} />
                           </div>
                       )}

                       {!booking.actions.canCancel && !booking.actions.canDownloadConfirmation && (
                           <Button variant="ghost" size="sm" className="pointer-events-none text-muted-foreground">
                              {t('seeDetails')}
                           </Button>
                       )}
                    </>
                 )}
             </div>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      layout
      transition={{ duration: 0.4, ease: [0.25, 0.4, 0.25, 1] }}
    >
      {cardContent}
    </motion.div>
  )
}
