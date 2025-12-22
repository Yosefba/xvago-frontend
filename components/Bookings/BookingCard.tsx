'use client'

// components/Bookings/BookingCard.tsx
import { useState, useCallback, useMemo } from 'react'
import Image from 'next/image'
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
  Star,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useTranslations } from 'next-intl'

interface BookingCardProps {
  booking: Booking
  onUpdate: () => void
}

// Extracted sub-components for reusability
const HotelImage = ({
  imageUrl,
  hotelName,
  onError,
}: {
  imageUrl: string
  hotelName: string
  onError: () => void
}) => {
  return (
    <Image
      src={imageUrl}
      alt={hotelName}
      onError={onError}
      width={800}
      height={600}
      sizes="(max-width: 768px) 100vw, 320px"
      unoptimized
      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
    />
  )
}

const HotelInfo = ({ booking }: { booking: Booking }) => {
  return (
    <div>
      <h2 className="text-foreground mb-2 text-lg font-semibold">{booking.hotel.name}</h2>

      {booking.hotel.starRating > 0 && (
        <div className="mb-3 flex items-center gap-0.5">
          {Array.from({ length: booking.hotel.starRating }).map((_, i) => (
            <Star
              key={i}
              className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
            />
          ))}
        </div>
      )}

      <div className="flex items-start gap-1">
        <MapPin className="mt-0.5 size-4.5 shrink-0" strokeWidth={1.5} />
        <p className="text-muted-foreground text-sm leading-relaxed">{booking.hotel.address}</p>
      </div>
    </div>
  )
}

const DateInfo = ({
  checkIn,
  checkOut,
  labelCheckIn,
  labelCheckOut,
}: {
  checkIn: string
  checkOut: string
  labelCheckIn: string
  labelCheckOut: string
}) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between">
        <span className="text-muted-foreground text-sm font-medium">{labelCheckIn}</span>
        <span className="text-foreground text-sm font-semibold">{formatDate(checkIn)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground text-sm font-medium">{labelCheckOut}</span>
        <span className="text-foreground text-sm font-semibold">{formatDate(checkOut)}</span>
      </div>
    </div>
  )
}

const RoomInfo = ({ room }: { room: Booking['room'] }) => {
  return (
    <div className="bg-card rounded-xl border p-4">
      <p className={`text-foreground text-sm font-semibold ${room.mealPlan ? 'mb-1' : ''}`}>
        {room.name}
      </p>
      {room.mealPlan && (
        <div className="flex items-center gap-1.5">
          <UtensilsCrossed className="text-muted-foreground h-3.5 w-3.5" />
          <p className="text-muted-foreground text-xs">{room.mealPlan}</p>
        </div>
      )}
    </div>
  )
}

const BookingStats = ({
  numberOfNights,
  numberOfRooms,
  numberOfGuests,
  formatLabel,
}: {
  numberOfNights: number
  numberOfRooms: number
  numberOfGuests: number
  formatLabel: (type: 'nights' | 'rooms' | 'guests', count: number) => string
}) => {
  const stats = useMemo(
    () => [
      {
        icon: Moon,
        label: formatLabel('nights', numberOfNights),
      },
      {
        icon: Hotel,
        label: formatLabel('rooms', numberOfRooms),
      },
      {
        icon: Users,
        label: formatLabel('guests', numberOfGuests),
      },
    ],
    [formatLabel, numberOfGuests, numberOfNights, numberOfRooms]
  )

  return (
    <div className="flex flex-wrap gap-2">
      {stats.map((stat, index) => (
        <Badge key={index} variant="outline" className="gap-1.5">
          <stat.icon className="h-3.5 w-3.5" />
          <span>{stat.label}</span>
        </Badge>
      ))}
    </div>
  )
}

const PriceBox = ({
  totalAmount,
  currency,
  variant = 'default',
  label,
}: {
  totalAmount: number | string
  currency: string
  variant?: 'default' | 'compact'
  label: string
}) => {
  return (
    <div
      className={cn(
        'bg-card rounded-lg p-4',
        variant === 'compact' ? 'flex items-center justify-between' : 'min-w-[180px] text-right'
      )}
    >
      <span
        className={cn(
          'text-muted-foreground font-medium',
          variant === 'compact' ? 'text-sm' : 'mb-1 block text-xs'
        )}
      >
        {label}
      </span>
      <span
        className={cn('text-foreground font-bold', variant === 'compact' ? 'text-xl' : 'text-2xl')}
      >
        {totalAmount} {currency}
      </span>
    </div>
  )
}

const BookingReference = ({
  reference,
  variant = 'default',
  label,
  inlineLabel,
}: {
  reference: string
  variant?: 'default' | 'inline'
  label: string
  inlineLabel: string
}) => {
  return (
    <div className={variant === 'default' ? 'mt-4 border-t pt-4' : ''}>
      <span
        className={`text-muted-foreground text-xs ${variant === 'inline' ? 'mr-2 inline' : 'mb-1 block'}`}
      >
        {variant === 'inline' ? inlineLabel : label}
      </span>
      <span
        className={`text-muted-foreground inline font-mono font-semibold ${variant === 'default' ? 'text-sm' : 'text-xs'}`}
      >
        {reference}
      </span>
    </div>
  )
}

const ActionButtons = ({
  booking,
  onUpdate,
  downloading,
  onDownload,
  downloadLabel,
  downloadingLabel,
}: {
  booking: Booking
  onUpdate: () => void
  downloading: boolean
  onDownload: () => void
  downloadLabel: string
  downloadingLabel: string
}) => (
  <div className="flex flex-col flex-wrap gap-2 sm:flex-row">
    {booking.actions.canDownloadConfirmation && (
      <Button
        variant="outline"
        size="default"
        onClick={onDownload}
        disabled={downloading}
        className="h-10 gap-2 rounded-xl px-4 text-sm leading-none font-semibold shadow-none transition-colors duration-200 hover:shadow-sm"
      >
        <Download className="h-4 w-4" />
        {downloading ? downloadingLabel : downloadLabel}
      </Button>
    )}
    {booking.actions.canCancel && <CancellationButton booking={booking} onSuccess={onUpdate} />}
  </div>
)

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const [downloading, setDownloading] = useState(false)
  const [imageError, setImageError] = useState(false)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const t = useTranslations('bookings.card')

  const formatStatLabel = useCallback(
    (type: 'nights' | 'rooms' | 'guests', count: number) => t(type, { count }),
    [t]
  )

  const handleDownloadReceipt = useCallback(async () => {
    try {
      setDownloading(true)
      const data = await downloadVoucher(booking.bookingReference)
      // Open the voucher URL in a new tab
      window.open(data.voucherUrl, '_blank')
    } catch (error) {
      console.error('Failed to download confirmation:', error)
      alert(t('downloadError'))
    } finally {
      setDownloading(false)
    }
  }, [booking.bookingReference, t])

  const handleImageError = useCallback(() => setImageError(true), [])

  const imageUrl = useMemo(
    () => booking.hotel.images?.[0]?.replace('{size}', 'x500') || '/placeholder.jpg',
    [booking.hotel.images]
  )

  // Mobile/Vertical Layout
  if (isMobile) {
    return (
      <Card className="text-foreground gap-0 overflow-hidden rounded-2xl border py-0 text-base leading-relaxed shadow-none">
        {/* Image */}
        <div className="relative h-[200px] overflow-hidden">
          <HotelImage
            imageUrl={imageError ? '/placeholder.jpg' : imageUrl}
            hotelName={booking.hotel.name}
            onError={handleImageError}
          />
          <div className="absolute top-3 left-3">
            <StatusBadge booking={booking} />
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="mb-4">
            <HotelInfo booking={booking} />
          </div>

          <div className="border-border border-t" />

          <div className="my-4">
            <DateInfo
              checkIn={booking.checkIn}
              checkOut={booking.checkOut}
              labelCheckIn={t('checkIn')}
              labelCheckOut={t('checkOut')}
            />
          </div>

          <div className="border-border border-t" />

          <div className="my-4">
            <RoomInfo room={booking.room} />
          </div>

          <div className="mb-4">
            <BookingStats
              numberOfNights={booking.numberOfNights}
              numberOfRooms={booking.numberOfRooms}
              numberOfGuests={booking.numberOfGuests}
              formatLabel={formatStatLabel}
            />
          </div>

          <div className="mb-4">
            <PriceBox
              totalAmount={booking.totalAmount}
              currency={booking.currency}
              variant="compact"
              label={t('totalAmount')}
            />
          </div>

          <ActionButtons
            booking={booking}
            onUpdate={onUpdate}
            downloading={downloading}
            onDownload={handleDownloadReceipt}
            downloadLabel={t('downloadConfirmation')}
            downloadingLabel={t('downloading')}
          />

          <BookingReference
            reference={booking.bookingReference}
            label={t('reference.label')}
            inlineLabel={t('reference.inline')}
          />
        </div>
      </Card>
    )
  }

  // Desktop/Horizontal Layout
  return (
    <Card className="text-foreground flex flex-row gap-0 overflow-hidden rounded-2xl py-0 text-base leading-relaxed">
      {/* Image Section */}
      <div className="relative w-80 shrink-0 overflow-hidden">
        <HotelImage
          imageUrl={imageError ? '/placeholder.jpg' : imageUrl}
          hotelName={booking.hotel.name}
          onError={handleImageError}
        />
        <div className="absolute top-1.5 left-1.5">
          <StatusBadge booking={booking} />
        </div>
      </div>

      {/* Content Section */}
      <div className="flex flex-1 flex-col p-6">
        {/* Header Row */}
        <div className="mb-4 flex items-start justify-between">
          <div className="mr-4 flex-1">
            <HotelInfo booking={booking} />
          </div>

          <PriceBox
            totalAmount={booking.totalAmount}
            currency={booking.currency}
            label={t('totalAmount')}
          />
        </div>

        {/* Info Grid */}
        <div className="mb-4 grid grid-cols-2 gap-4">
          {/* Dates with Icon */}
          <div className="rounded-xl border p-4">
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays className="text-foreground h-4 w-4" />
              <span className="text-foreground text-sm font-semibold">{t('dates')}</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs">{t('checkIn')}</span>
                <span className="text-foreground text-xs font-semibold">
                  {formatDate(booking.checkIn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs">{t('checkOut')}</span>
                <span className="text-foreground text-xs font-semibold">
                  {formatDate(booking.checkOut)}
                </span>
              </div>
            </div>
          </div>

          {/* Room Info */}
          <RoomInfo room={booking.room} />
        </div>

        {/* Stats and Actions Row */}
        <div className="mt-auto flex items-center justify-between">
          <BookingStats
            numberOfNights={booking.numberOfNights}
            numberOfRooms={booking.numberOfRooms}
            numberOfGuests={booking.numberOfGuests}
            formatLabel={formatStatLabel}
          />

          <ActionButtons
            booking={booking}
            onUpdate={onUpdate}
            downloading={downloading}
            onDownload={handleDownloadReceipt}
            downloadLabel={t('downloadConfirmation')}
            downloadingLabel={t('downloading')}
          />
        </div>

        <BookingReference
          reference={booking.bookingReference}
          variant="inline"
          label={t('reference.label')}
          inlineLabel={t('reference.inline')}
        />
      </div>
    </Card>
  )
}
