import React from 'react'
import { useTranslations } from 'next-intl'
import { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto'
import type { RoomAvailabilityError } from '@/lib/api/hotels'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { RoomHeader } from './RoomAvailability/RoomHeader'
import { RoomCard } from './RoomAvailability/RoomCard'
import { LayoutGroup, motion } from 'framer-motion'
import { AlertCircle, RefreshCw, Calendar, HelpCircle } from 'lucide-react'
import type { SupportedCurrency } from '@/lib/currency/constants'

interface RoomAvailabilityProps {
  roomsData: RoomAvailabilityDto | null
  loading: boolean
  error?: RoomAvailabilityError | null
  onRetry?: () => void
  onBook?: (hash: string, roomName: string, price: string) => void
  currencyCode: SupportedCurrency
}

export const RoomAvailability: React.FC<RoomAvailabilityProps> = ({
  roomsData,
  loading,
  error,
  onRetry,
  onBook,
  currencyCode,
}) => {
  const t = useTranslations('hotel.rooms')
  const [activeRoomIndex, setActiveRoomIndex] = React.useState<number | null>(null)

  if (loading) {
    return <RoomAvailabilitySkeleton />
  }

  // Handle error states
  if (error) {
    return <RoomAvailabilityError error={error} onRetry={onRetry} />
  }

  // Handle no availability (empty results without error)
  if (!roomsData || !roomsData.rooms || roomsData.rooms.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <div className="bg-background border-border rounded-[30px] border p-10 text-center md:p-16">
          <h6 className="text-foreground mb-3 text-lg font-semibold tracking-tight md:text-xl">
            {t('none.title')}
          </h6>
          <p className="text-muted-foreground text-[0.9375rem] leading-relaxed">
            {t('none.subtitle')}
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="w-full">
      <RoomHeader />
      <LayoutGroup>
        <div className="mx-auto w-full">
          <div className="border-border/80 divide-border/60 divide-y overflow-hidden rounded-4xl border shadow-[0_0_32px_rgba(15,23,42,0.08)]">
            {roomsData.rooms.map((room, roomIndex) => (
              <RoomCard
                // Room names are not guaranteed unique; use index for stability.
                key={room.roomId ?? room.rateId ?? room.id ?? room.code ?? roomIndex}
                roomName={room.name ?? 'Room'}
                bathroom={room.bathroom}
                images={room.images ?? []}
                rates={room.rates ?? [room]}
                showRoomAmenities={room.showRoomAmenities}
                onBook={onBook}
                index={roomIndex}
                isActive={activeRoomIndex === roomIndex}
                onOpen={() => setActiveRoomIndex(roomIndex)}
                onClose={() => setActiveRoomIndex(null)}
                ariaLabelOpen={t('card.openAria', { defaultValue: 'View room details and rates' })}
                currencyCode={currencyCode}
              />
            ))}
          </div>
        </div>
      </LayoutGroup>
    </div>
  )
}

/**
 * Error component for room availability failures
 */
const RoomAvailabilityError: React.FC<{ error: RoomAvailabilityError; onRetry?: () => void }> = ({
  error,
  onRetry,
}) => {
  const t = useTranslations('hotel.rooms.error')

  const getErrorIcon = () => {
    switch (error.type) {
      case 'NO_AVAILABILITY':
        return <Calendar className="text-muted-foreground/60 h-12 w-12" strokeWidth={1.5} />
      case 'SERVICE_UNAVAILABLE':
        return <RefreshCw className="text-muted-foreground/60 h-12 w-12" strokeWidth={1.5} />
      case 'SERVER_ERROR':
      case 'BAD_REQUEST':
        return <AlertCircle className="text-muted-foreground/60 h-12 w-12" strokeWidth={1.5} />
      default:
        return <HelpCircle className="text-muted-foreground/60 h-12 w-12" strokeWidth={1.5} />
    }
  }

  const getErrorTitle = () => {
    switch (error.type) {
      case 'NO_AVAILABILITY':
        return t('noAvailability.title')
      case 'SERVICE_UNAVAILABLE':
        return t('serviceUnavailable.title')
      case 'SERVER_ERROR':
        return t('serverError.title')
      case 'BAD_REQUEST':
        return t('badRequest.title')
      default:
        return t('unknown.title')
    }
  }

  const getErrorMessage = () => {
    switch (error.type) {
      case 'NO_AVAILABILITY':
        return t('noAvailability.message')
      case 'SERVICE_UNAVAILABLE':
        return t('serviceUnavailable.message')
      case 'SERVER_ERROR':
        return t('serverError.message')
      case 'BAD_REQUEST':
        return t('badRequest.message')
      default:
        return t('unknown.message')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <div className="bg-background border-border rounded-[30px] border p-10 text-center md:p-16">
        <div className="mx-auto mb-4 flex justify-center">{getErrorIcon()}</div>

        <h6 className="text-foreground mb-3 text-lg font-semibold tracking-tight md:text-xl">
          {getErrorTitle()}
        </h6>

        <p className="text-muted-foreground text-[0.9375rem] leading-relaxed">
          {getErrorMessage()}
        </p>

        {/* Suggestions for no availability */}
        {error.showAlternatives && (
          <div className="mx-auto mt-6 max-w-xs">
            <p className="text-muted-foreground mb-3 text-sm font-medium">
              {t('suggestions.title')}
            </p>
            <ul className="text-muted-foreground/80 space-y-1.5 text-sm">
              <li>{t('suggestions.changeDates')}</li>
              <li>{t('suggestions.changeGuests')}</li>
              <li>{t('suggestions.similarHotels')}</li>
            </ul>
          </div>
        )}

        {/* Retry button */}
        {error.canRetry && onRetry && (
          <div className="mt-6">
            <Button onClick={onRetry} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              {t('actions.retry')}
            </Button>
          </div>
        )}

        {/* Support message for server errors */}
        {error.showSupport && (
          <p className="text-muted-foreground/70 mt-6 text-sm">{t('support.message')}</p>
        )}
      </div>
    </motion.div>
  )
}

export const RoomAvailabilitySkeleton: React.FC = () => {
  return (
    <div className="w-full">
      <div className="border-border mb-9 border-b pb-6">
        <Skeleton className="mb-2 h-12 w-64 rounded-xl" />
        <Skeleton className="h-6 w-[350px] rounded-lg" />
      </div>

      <div className="mx-auto w-full">
        <div className="border-border/80 divide-border/60 divide-y overflow-hidden rounded-4xl border">
          {[1, 2, 3].map(i => (
            <Card key={i} className="overflow-hidden rounded-none border-none p-0 shadow-none">
              <div className="grid grid-cols-1 gap-0 md:grid-cols-[300px_1fr]">
                <Skeleton className="h-60 w-full shrink-0 rounded-none md:h-[260px]" />
                <div className="p-6 md:p-8">
                  <Skeleton className="mb-5 h-9 w-[70%] rounded-xl" />
                  <Skeleton className="mb-6 h-7 w-[45%] rounded-xl" />
                  <Skeleton className="h-30 w-full rounded-[10px]" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

export default RoomAvailability
