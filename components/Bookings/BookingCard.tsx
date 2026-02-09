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
  ArrowRight,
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
    <div className="group bg-card border-border/50 relative overflow-hidden rounded-3xl border shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-all duration-300 md:hover:-translate-y-1 md:hover:shadow-xl">
      <div className={cn('bg-card flex flex-col sm:flex-row', isMobile ? '' : 'h-full')}>
        {/* Image Section - Large Thumbnail */}
        <div className="relative shrink-0 overflow-hidden sm:w-72">
          <div className="bg-muted relative h-48 w-full sm:h-full">
            <Image
              src={imageError ? '/placeholder.jpg' : imageUrl}
              alt={booking.hotel.name}
              onError={() => setImageError(true)}
              fill
              className="object-cover transition-transform duration-700 md:group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 300px"
              priority
              unoptimized
            />
          </div>
          <div className="absolute top-4 left-4 z-10">
            <StatusBadge booking={booking} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent sm:hidden" />

          {/* Mobile Title Overlay */}
          {isMobile && (
            <div className="absolute right-4 bottom-4 left-4 text-white">
              <h3 className="truncate text-xl font-bold tracking-tight">{booking.hotel.name}</h3>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-xs text-white/90 backdrop-blur-md">
                  {booking.bookingReference}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
          {/* Header (Desktop) */}
          {!isMobile && (
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="text-foreground md:group-hover:text-primary truncate text-xl font-bold tracking-tight transition-colors">
                  {booking.hotel.name}
                </h3>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                    <MapPin className="text-primary/70 h-4 w-4 shrink-0" />
                    <span className="max-w-[300px] truncate">{booking.hotel.address}</span>
                  </div>
                  <span className="text-border mx-1">|</span>
                  <span
                    className="text-muted-foreground bg-muted hover:bg-muted/80 cursor-copy rounded px-1.5 py-0.5 font-mono text-xs transition-colors"
                    title={t('reference.label')}
                  >
                    {booking.bookingReference}
                  </span>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-foreground text-lg font-bold">
                  {booking.totalAmount}
                  <span className="text-muted-foreground ml-1 text-sm font-medium">
                    {booking.currency}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Key Info Grid */}
          <div className="border-border/40 my-2 grid grid-cols-2 gap-x-6 gap-y-4 border-y py-4">
            {/* Dates */}
            <div className="col-span-2 flex items-start gap-3 sm:col-span-1">
              <div className="shrink-0 rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                <CalendarRange className="h-5 w-5" />
              </div>
              <div>
                <div className="text-muted-foreground mb-0.5 text-xs font-medium tracking-wider uppercase">
                  {t('dates')}
                </div>
                <div className="text-foreground text-sm font-semibold">{dateRange}</div>
                <div className="text-muted-foreground mt-0.5 text-xs">
                  {t('nights', { count: booking.numberOfNights })}
                </div>
              </div>
            </div>

            {/* Guests & Room */}
            <div className="col-span-2 flex items-start gap-3 sm:col-span-1">
              <div className="shrink-0 rounded-lg bg-purple-500/10 p-2 text-purple-600 dark:text-purple-400">
                <BedDouble className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-muted-foreground mb-0.5 text-xs font-medium tracking-wider uppercase">
                  {t('details')}
                </div>
                <div
                  className="text-foreground truncate text-sm font-semibold"
                  title={booking.room.name}
                >
                  {booking.room.name}
                </div>
                <div className="text-muted-foreground mt-0.5 flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {t('guests', { count: booking.numberOfGuests })}
                  </span>
                  {booking.room.mealPlan && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1 truncate font-medium text-emerald-600 dark:text-emerald-400/90">
                        <UtensilsCrossed className="h-3 w-3" />
                        {booking.room.mealPlan}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-auto flex flex-col items-stretch justify-between gap-3 pt-4 sm:flex-row sm:items-center">
            {isMobile && (
              <div className="border-border/40 flex items-center justify-between border-b pb-2 sm:border-none sm:pb-0">
                <div className="text-muted-foreground text-sm">{t('total')}</div>
                <div className="text-foreground text-lg font-bold">
                  {booking.totalAmount}
                  <span className="text-muted-foreground ml-1 text-sm font-medium">
                    {booking.currency}
                  </span>
                </div>
              </div>
            )}

            <div className="flex w-full justify-end gap-2 sm:ml-auto sm:w-auto">
              {/* Past Booking: Book Again */}
              {booking.isPast ||
              booking.status === 'completed' ||
              booking.status === 'cancelled' ? (
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleBookAgain}
                  className="bg-primary/90 hover:bg-primary w-full gap-2 shadow-sm sm:w-auto"
                >
                  <Repeat className="h-4 w-4" />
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
                      className="flex-1 gap-2 sm:flex-none"
                    >
                      <Download className={cn('h-4 w-4', downloading && 'animate-pulse')} />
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
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground pointer-events-none"
                    >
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
