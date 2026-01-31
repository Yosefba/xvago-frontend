'use client'

import { useState, useCallback, useMemo } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Booking, downloadVoucher } from '../../lib/api/bookings'
import { formatDate } from '../../utils/dateHelpers'
import { StatusBadge } from './StatusBadge'
import { CancellationButton } from './CancellationButton'
import {
  CalendarDays,
  Download,
  Hotel,
  MapPin,
  Moon,
  Users,
  UtensilsCrossed,
  ArrowRight,
  Sparkles,
  Bed,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/use-mobile'
import { useTranslations } from 'next-intl'

interface BookingCardProps {
  booking: Booking
  onUpdate: () => void
}

const variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const [downloading, setDownloading] = useState(false)
  const [imageError, setImageError] = useState(false)
  const isMobile = useIsMobile()
  const t = useTranslations('bookings.card')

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

  const imageUrl = useMemo(
    () => booking.hotel.images?.[0]?.replace('{size}', 'x500') || '/placeholder.jpg',
    [booking.hotel.images]
  )

  const cardContent = (
    <div className="group relative overflow-hidden rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-xl transition-all duration-500 hover:border-primary/20">
      {/* Premium Glass Effect Overlay on Hover */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      
      <div className={cn("flex flex-col sm:flex-row bg-card", isMobile ? "" : "h-full")}>
        {/* Image Section */}
        <div className="relative shrink-0 overflow-hidden sm:w-72">
          <div className="relative h-56 sm:h-full w-full">
            <Image
              src={imageError ? '/placeholder.jpg' : imageUrl}
              alt={booking.hotel.name}
              onError={() => setImageError(true)}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 300px"
              priority
            />
          </div>
          <div className="absolute top-4 left-4 z-10">
             <div className="shadow-lg backdrop-blur-md bg-background/50 rounded-full px-1 py-1">
               <StatusBadge booking={booking} />
             </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent sm:hidden" />
          
           {/* Mobile Title Overlay */}
           {isMobile && (
             <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-xl font-bold truncate tracking-tight">{booking.hotel.name}</h3>
                <p className="text-white/80 text-sm flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="truncate">{booking.hotel.address}</span>
                </p>
             </div>
           )}
        </div>

        {/* Content Section */}
        <div className="flex flex-1 flex-col p-5 sm:p-6 min-w-0">
          
          {/* Header (Desktop) */}
          {!isMobile && (
            <div className="mb-6 flex justify-between items-start gap-4">
              <div className="min-w-0 flex-1">
                 <h3 className="text-xl font-bold text-foreground tracking-tight group-hover:text-primary transition-colors truncate">
                   {booking.hotel.name}
                 </h3>
                 <div className="flex items-center gap-1.5 text-muted-foreground text-sm mt-1">
                    <MapPin className="w-4 h-4 text-primary/70 shrink-0" />
                    <span className="truncate">{booking.hotel.address}</span>
                 </div>
              </div>
              <div className="text-right shrink-0 ml-4">
                <div className="text-sm text-muted-foreground font-medium">{t('totalAmount')}</div>
                <div className="text-2xl font-bold text-foreground">
                  {booking.totalAmount}
                  <span className="text-base font-medium text-muted-foreground ml-1">{booking.currency}</span>
                </div>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-muted/30 rounded-2xl border border-border/50 mb-6">
            <div className="space-y-1.5">
               <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {t('checkIn')}
               </div>
               <div className="font-semibold text-sm">{formatDate(booking.checkIn)}</div>
            </div>
            <div className="space-y-1.5">
               <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5" />
                  {t('checkOut')}
               </div>
               <div className="font-semibold text-sm">{formatDate(booking.checkOut)}</div>
            </div>
            
            <div className="col-span-2 space-y-1.5 border-l border-border/50 pl-4 sm:border-none sm:pl-0">
               <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Bed className="w-3.5 h-3.5" />
                  Room Details
               </div>
               <div className="font-medium text-sm truncate" title={booking.room.name}>{booking.room.name}</div>
               {booking.room.mealPlan && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                     <UtensilsCrossed className="w-3 h-3" />
                     {booking.room.mealPlan}
                  </div>
               )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-auto pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
             <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="px-2.5 py-1 text-muted-foreground font-normal bg-transparent">
                   <Moon className="w-3.5 h-3.5 mr-1.5" />
                   {booking.numberOfNights} Nights
                </Badge>
                <Badge variant="outline" className="px-2.5 py-1 text-muted-foreground font-normal bg-transparent">
                   <Users className="w-3.5 h-3.5 mr-1.5" />
                   {booking.numberOfGuests} Guests
                </Badge>
             </div>

             <div className="flex items-center gap-3">
               {isMobile && (
                  <div className="flex-1">
                      <div className="text-2xl font-bold text-foreground">
                        {booking.totalAmount}
                        <span className="text-base font-medium text-muted-foreground ml-1">{booking.currency}</span>
                      </div>
                  </div>
               )}
               
               <div className="flex gap-2 flex-1 sm:flex-initial justify-end">
                   {booking.actions.canDownloadConfirmation && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleDownloadReceipt}
                        disabled={downloading}
                        className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                        title={t('downloadConfirmation')}
                      >
                         <Download className={cn("h-4.5 w-4.5", downloading && "animate-pulse")} />
                      </Button>
                    )}
                    {booking.actions.canCancel && (
                      <div className="w-full sm:w-auto">
                        <CancellationButton booking={booking} onSuccess={onUpdate} />
                      </div>
                    )}
               </div>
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
