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

interface RoomAvailabilityProps {
  roomsData: RoomAvailabilityDto | null
  loading: boolean
  error?: RoomAvailabilityError | null
  onRetry?: () => void
  onBook?: (hash: string, roomName: string, price: string) => void
}

export const RoomAvailability: React.FC<RoomAvailabilityProps> = ({
  roomsData,
  loading,
  error,
  onRetry,
  onBook,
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
  if (!roomsData || !roomsData.roomsAvailable || roomsData.roomsAvailable.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <div className="bg-muted border-border rounded-lg border p-10 text-center md:p-16">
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
      <div className="bg-card text-card-foreground rounded-[36px] border p-6 md:rounded-[44px] md:p-8">
        <RoomHeader roomCount={roomsData.roomsAvailable.length} />

        <LayoutGroup>
          <div className="flex flex-col gap-4 md:gap-6">
            {roomsData.roomsAvailable.map((room, roomIndex) => (
              <RoomCard
                // Room names are not guaranteed unique; use index for stability.
                key={roomIndex}
                roomName={room.roomName}
                bathroom={room.bathroom}
                images={room.images}
                rates={room.rates}
                showRoomAmenities={room.showRoomAmenities}
                onBook={onBook}
                index={roomIndex}
                isActive={activeRoomIndex === roomIndex}
                onOpen={() => setActiveRoomIndex(roomIndex)}
                onClose={() => setActiveRoomIndex(null)}
                ariaLabelOpen={t('card.openAria', { defaultValue: 'View room details and rates' })}
              />
            ))}
          </div>
        </LayoutGroup>
      </div>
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
        return <Calendar className="h-12 w-12 text-amber-500" />
      case 'SERVICE_UNAVAILABLE':
        return <RefreshCw className="h-12 w-12 text-orange-500" />
      case 'SERVER_ERROR':
      case 'BAD_REQUEST':
        return <AlertCircle className="h-12 w-12 text-red-500" />
      default:
        return <HelpCircle className="h-12 w-12 text-gray-500" />
    }
  }

  const getErrorTitle = () => {
    switch (error.type) {
      case 'NO_AVAILABILITY':
        return t('noAvailability.title', { defaultValue: 'No Rooms Available' })
      case 'SERVICE_UNAVAILABLE':
        return t('serviceUnavailable.title', { defaultValue: 'Service Temporarily Unavailable' })
      case 'SERVER_ERROR':
        return t('serverError.title', { defaultValue: 'Something Went Wrong' })
      case 'BAD_REQUEST':
        return t('badRequest.title', { defaultValue: 'Invalid Request' })
      default:
        return t('unknown.title', { defaultValue: 'Error Loading Rooms' })
    }
  }

  const getErrorMessage = () => {
    switch (error.type) {
      case 'NO_AVAILABILITY':
        return (
          t('noAvailability.message', {
            defaultValue: 'Unfortunately, there are no rooms available for your selected dates.',
          }) || error.message
        )
      case 'SERVICE_UNAVAILABLE':
        return (
          t('serviceUnavailable.message', {
            defaultValue:
              'Our hotel provider is temporarily unavailable. Please try again in a few moments.',
          }) || error.message
        )
      case 'SERVER_ERROR':
        return (
          t('serverError.message', {
            defaultValue: 'Something went wrong. Please contact support if this persists.',
          }) || error.message
        )
      case 'BAD_REQUEST':
        return (
          t('badRequest.message', {
            defaultValue: 'Invalid request parameters. Please try again.',
          }) || error.message
        )
      default:
        return (
          t('unknown.message', {
            defaultValue: 'An unexpected error occurred. Please try again.',
          }) || error.message
        )
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <div className="bg-card border-border rounded-[60px] border p-10 text-center md:p-16">
        <div className="mx-auto mb-4 flex justify-center">{getErrorIcon()}</div>

        <h6 className="text-foreground mb-3 text-lg font-semibold tracking-tight md:text-xl">
          {getErrorTitle()}
        </h6>

        <p className="text-muted-foreground mb-6 text-[0.9375rem] leading-relaxed">
          {getErrorMessage()}
        </p>

        {/* Action buttons based on error type */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          {/* Retry button for service unavailable or unknown errors */}
          {error.canRetry && onRetry && (
            <Button onClick={onRetry} variant="default" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              {t('actions.retry', { defaultValue: 'Try Again' })}
            </Button>
          )}

          {/* Alternative suggestions for no availability */}
          {error.showAlternatives && (
            <div className="mt-4 w-full">
              <p className="text-muted-foreground mb-3 text-sm font-medium">
                {t('suggestions.title', { defaultValue: 'Try:' })}
              </p>
              <ul className="text-muted-foreground space-y-2 text-left text-sm">
                <li>• {t('suggestions.changeDates', { defaultValue: 'Adjusting your dates' })}</li>
                <li>
                  • {t('suggestions.changeGuests', { defaultValue: 'Changing number of guests' })}
                </li>
                <li>
                  •{' '}
                  {t('suggestions.similarHotels', {
                    defaultValue: 'Viewing similar hotels nearby',
                  })}
                </li>
              </ul>
            </div>
          )}

          {/* Support contact for server errors */}
          {error.showSupport && (
            <p className="text-muted-foreground mt-4 text-sm">
              {t('support.message', {
                defaultValue: 'If this problem persists, please contact our support team.',
              })}
            </p>
          )}
        </div>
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

      {[1, 2, 3].map(i => (
        <Card
          key={i}
          className="border-border mb-6 overflow-hidden rounded-none border-[1.5px] shadow-sm md:mb-8 md:rounded-2xl"
        >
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
  )
}

export default RoomAvailability
