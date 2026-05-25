'use client'

import * as React from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { Bed, ChevronRight } from 'lucide-react'

import type { RateDto } from '@/types/RoomAvailabilityDto'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ExpandableCardModal } from '@/components/ui/ExpandableCardModal'
import { RoomAmenitiesStrip } from './RoomAmenitiesStrip'
import { RoomRateCard } from './RoomRateCard'
import { RoomGallery } from './RoomGallery'
import type { SupportedCurrency } from '@/lib/currency/constants'
import { formatCurrency } from '@/lib/currency/display'

interface RoomCardProps {
  roomName: string
  bathroom?: string
  images?: string[]
  rates: RateDto[]
  showRoomAmenities?: Array<{ value: string; name: string }>
  onBook?: (hash: string, roomName: string, price: string) => void
  index: number
  isActive: boolean
  onOpen: () => void
  onClose: () => void
  ariaLabelOpen: string
  currencyCode: SupportedCurrency
}

export const RoomCard: React.FC<RoomCardProps> = React.memo(
  ({
    roomName,
    bathroom,
    images,
    rates,
    showRoomAmenities,
    onBook,
    index,
    isActive,
    onOpen,
    onClose,
    ariaLabelOpen,
    currencyCode,
  }) => {
    const t = useTranslations('hotel.rooms.card')
    const locale = useLocale()

    const primaryImage = images?.[0]
    const cheapestRate = React.useMemo(() => {
      if (rates.length === 0) return null
      let best = rates[0]
      let bestN = Number(best.price?.amount)
      for (const r of rates) {
        const n = Number(r.price?.amount)
        if (!Number.isFinite(n)) continue
        if (!Number.isFinite(bestN) || n < bestN) {
          best = r
          bestN = n
        }
      }
      return best
    }, [rates])

    const formattedCheapestRate = React.useMemo(() => {
      if (!cheapestRate) return null
      const amount = cheapestRate.price?.amount
      const currency = cheapestRate.price?.currency ?? currencyCode
      if (amount === undefined) return null
      return formatCurrency(amount, currency, locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })
    }, [cheapestRate, currencyCode, locale])

    const handleOpenChange = React.useCallback(
      (nextOpen: boolean) => {
        if (nextOpen) onOpen()
        else onClose()
      },
      [onOpen, onClose]
    )

    const handleReserve = React.useCallback(
      (rate: RateDto) => {
        if (!onBook) return
        const offerId = rate.rateId ?? rate.id ?? rate.roomId
        const amount = rate.price?.amount
        if (!offerId || amount === undefined) return
        onBook(offerId, roomName, String(amount))
      },
      [onBook, roomName]
    )

    const cardLayoutId = `room-card-${index}`
    const titleLayoutId = `room-title-${index}`
    const imageLayoutId = `room-image-${index}`

    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <motion.div layoutId={cardLayoutId}>
          <Card className="overflow-hidden rounded-none border-none p-0 shadow-none md:h-75">
            <div className="grid h-full grid-cols-1 gap-0 md:grid-cols-[24rem_1fr]">
              <motion.div
                layoutId={imageLayoutId}
                className="bg-muted relative aspect-16/10 w-full md:aspect-auto md:h-full"
              >
                {primaryImage ? (
                  <Image
                    src={
                      primaryImage.includes('{size}')
                        ? primaryImage.replace('{size}', '1024x768')
                        : primaryImage
                    }
                    alt={roomName}
                    fill
                    sizes="(max-width: 768px) 100vw, 240px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="from-background via-muted to-muted/30 flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br p-6 text-center">
                    <Bed className="text-muted-foreground/70 h-10 w-10" aria-hidden="true" />
                    <span className="text-muted-foreground max-w-[85%] text-xs font-medium">
                      {t('noImageLabel', {
                        defaultValue: 'No image available for this room',
                      })}
                    </span>
                  </div>
                )}
              </motion.div>

              <div className="flex flex-col gap-4 p-5 md:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <motion.h3
                      layoutId={titleLayoutId}
                      className="text-foreground line-clamp-2 text-lg font-semibold tracking-tight"
                    >
                      {roomName}
                    </motion.h3>
                    {bathroom ? (
                      <div className="text-muted-foreground mt-1 text-sm font-medium">
                        {bathroom}
                      </div>
                    ) : null}
                  </div>
                </div>

                {showRoomAmenities && showRoomAmenities.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {showRoomAmenities.slice(0, 3).map(a => (
                      <div
                        key={a.value}
                        className="border-border bg-muted text-foreground rounded-full border px-3 py-1 text-xs font-semibold"
                      >
                        {a.name}
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="mt-auto flex flex-col items-end gap-3 sm:items-end">
                  <div className="text-right">
                    <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                      {t('fromLabel', { defaultValue: 'From' })}
                    </div>
                    <div className="text-foreground flex items-baseline gap-1 text-xl font-bold tracking-tight tabular-nums md:text-2xl">
                      <span>{formattedCheapestRate ?? '-'}</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size={'lg'}
                    onClick={onOpen}
                    className="h-12 w-full gap-2 rounded-xl sm:w-auto"
                    aria-label={ariaLabelOpen}
                  >
                    {t('openCta', { defaultValue: 'View details & rates' })}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        <ExpandableCardModal
          open={isActive}
          onOpenChange={handleOpenChange}
          title={roomName}
          description={t('modalDescription', {
            defaultValue: 'Room details, amenities, and rates',
          })}
          layoutId={cardLayoutId}
          maxWidthClassName="sm:max-w-[1000px]"
        >
          <div className="p-4 md:p-6">
            <div className="mb-4">
              <motion.h3
                layoutId={titleLayoutId}
                className="text-foreground text-xl font-semibold tracking-tight md:text-2xl"
              >
                {roomName}
              </motion.h3>
              {bathroom ? (
                <div className="text-muted-foreground mt-1 text-sm font-medium">{bathroom}</div>
              ) : null}
            </div>

            {images && images.length > 0 ? (
              <motion.div layoutId={imageLayoutId}>
                <RoomGallery images={images} roomName={roomName} className="rounded-3xl" />
              </motion.div>
            ) : null}

            {showRoomAmenities && showRoomAmenities.length > 0 ? (
              <div className="mt-5">
                <RoomAmenitiesStrip
                  amenities={showRoomAmenities}
                  title={t('amenitiesTitle', { defaultValue: 'Room amenities' })}
                />
              </div>
            ) : null}

            <div className="mt-6">
              <div className="text-muted-foreground mb-3 text-sm font-semibold">
                {t('ratesTitle', { defaultValue: 'Rates' })}
              </div>
              <div className="flex flex-col gap-3">
                {rates.map(rate => (
                  <RoomRateCard
                    key={rate.rateId ?? rate.id ?? rate.roomId ?? rate.code}
                    bedding={rate.bedding ?? rate.name ?? rate.code}
                    showMeal={rate.board?.name ?? rate.board?.code}
                    noChildMeal={rate.noChildMeal ?? false}
                    freeCancellation={Boolean(
                      rate.cancellation && 'refundable' in rate.cancellation
                        ? rate.cancellation.refundable
                        : false
                    )}
                    cancellationPolicy={rate.cancellation}
                    price={rate.price?.amount}
                    currencyCode={rate.price?.currency ?? currencyCode}
                    taxesNotIncluded={rate.taxesNotIncluded ?? []}
                    onReserve={() => handleReserve(rate)}
                    disabled={!onBook || !(rate.rateId ?? rate.id ?? rate.roomId)}
                  />
                ))}
              </div>
            </div>
          </div>
        </ExpandableCardModal>
      </motion.div>
    )
  },
  // Custom comparison: prevent unnecessary re-renders
  (prevProps, nextProps) => {
    // Compare primitive values
    if (
      prevProps.roomName !== nextProps.roomName ||
      prevProps.bathroom !== nextProps.bathroom ||
      prevProps.index !== nextProps.index ||
      prevProps.onBook !== nextProps.onBook ||
      prevProps.isActive !== nextProps.isActive ||
      prevProps.onOpen !== nextProps.onOpen ||
      prevProps.onClose !== nextProps.onClose ||
      prevProps.ariaLabelOpen !== nextProps.ariaLabelOpen ||
      prevProps.currencyCode !== nextProps.currencyCode
    ) {
      return false
    }

    // Compare arrays length and content
    if (prevProps.images?.length !== nextProps.images?.length) {
      return false
    }
    if (prevProps.images && nextProps.images) {
      for (let i = 0; i < prevProps.images.length; i++) {
        if (prevProps.images[i] !== nextProps.images[i]) {
          return false
        }
      }
    }

    if (prevProps.rates.length !== nextProps.rates.length) {
      return false
    }
    // Compare rates by stable offer identifiers.
    for (let i = 0; i < prevProps.rates.length; i++) {
      if (
        (prevProps.rates[i].rateId ?? prevProps.rates[i].id ?? prevProps.rates[i].roomId) !==
        (nextProps.rates[i].rateId ?? nextProps.rates[i].id ?? nextProps.rates[i].roomId)
      ) {
        return false
      }
    }

    // Compare amenities
    if (prevProps.showRoomAmenities?.length !== nextProps.showRoomAmenities?.length) {
      return false
    }
    if (prevProps.showRoomAmenities && nextProps.showRoomAmenities) {
      for (let i = 0; i < prevProps.showRoomAmenities.length; i++) {
        if (
          prevProps.showRoomAmenities[i].value !== nextProps.showRoomAmenities[i].value ||
          prevProps.showRoomAmenities[i].name !== nextProps.showRoomAmenities[i].name
        ) {
          return false
        }
      }
    }

    return true
  }
)

RoomCard.displayName = 'RoomCard'
