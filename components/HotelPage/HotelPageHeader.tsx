'use client'

import { useLocale, useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { MapPinned } from 'lucide-react'
import { NotoEmoji } from '../ui/NotoEmoji'
import { DEFAULT_CURRENCY } from '@/lib/currency/constants'
import { formatCurrency } from '@/lib/currency/display'
import { HOTEL_PAGE_META_TEXT } from './sectionStyles'

interface HotelCardProps {
  name: string
  address: string
  rating: number
  isEcoCertified?: boolean
  distanceFromCenter: string
  distanceFromLandmark: string
  priceFrom: number | null
  currency?: string
  loyaltyPoints?: number
  onShowMap?: () => void
  onShowRooms?: () => void
  isLoading?: boolean
  isPriceLoading?: boolean
  totalNights?: number
}

const HotelPageHeader: React.FC<HotelCardProps> = ({
  name,
  address,
  rating,
  isEcoCertified = false,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  distanceFromCenter,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  distanceFromLandmark,
  priceFrom,
  currency = DEFAULT_CURRENCY,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  loyaltyPoints,
  onShowMap,
  onShowRooms,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  isLoading = false,
  isPriceLoading = false,
  totalNights = 1,
}) => {
  const t = useTranslations('hotel.header')
  const locale = useLocale()
  const hasFinitePrice = Number.isFinite(priceFrom)
  const formattedPrice =
    hasFinitePrice
      ? formatCurrency(priceFrom, currency, locale, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })
      : null
  const showRoomsAction = Boolean(onShowRooms)
  const showPrice = !isPriceLoading && hasFinitePrice
  const reservePriceSlot = isPriceLoading || showPrice

  return (
    <article
      aria-label={`Hotel: ${name}`}
      className={cn(
        'bg-background relative my-6 flex w-full min-w-0 flex-col justify-between gap-7 transition-all duration-300 sm:my-7 md:flex-row md:items-center md:gap-6 lg:my-8'
      )}
    >
      <div className="min-w-0 flex-1">
        {/* Rating */}
        <div
          className="mb-3 flex items-center gap-0.5"
          role="img"
          aria-label={`${rating} star rating`}
        >
          {[...Array(rating)].map((_, i) => (
            <NotoEmoji
              key={i}
              emoji="⭐"
              size={20}
              className="drop-shadow-[0px_0px_1px_rgba(0,0,0,1)]"
            />
          ))}
        </div>

        {/* Title & Eco Badge */}
        <div className="mb-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <h1 className="text-foreground text-[1.75rem] leading-[1.1] font-semibold tracking-tight text-balance sm:text-[2rem] lg:text-[2.25rem]">
            {name}
          </h1>
          {isEcoCertified && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant="secondary"
                    className="h-[26px] cursor-default gap-2 border-0 px-3 text-[12px] font-semibold hover:scale-102 sm:h-[30px] sm:text-[13px]"
                  >
                    <span className="h-2 w-2 animate-pulse rounded-full bg-green-600 dark:bg-green-400" />
                    {t('ecoCertified')}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p>{t('ecoTooltip')}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>

        {/* Address */}
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <div className={cn(HOTEL_PAGE_META_TEXT, 'flex min-w-0 items-start gap-1.5 font-normal')}>
            <MapPinned className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
            <span className="line-clamp-2 text-pretty">{address}</span>
          </div>
          {onShowMap && (
            <>
              <span className={cn(HOTEL_PAGE_META_TEXT, 'hidden sm:block')}>•</span>
              <button
                onClick={e => {
                  e.stopPropagation()
                  onShowMap()
                }}
                className="group text-primary hover:text-primary/90 focus-visible:outline-primary relative cursor-pointer text-xs leading-5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[0.8125rem]"
              >
                {t('showOnMap')}
                <span className="bg-primary absolute bottom-[-2px] left-0 h-[2px] w-0 transition-all duration-200 group-hover:w-full" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Right Action Section */}
      <div
        className={cn(
          'flex w-full min-w-0 flex-row items-end gap-4 md:w-auto md:flex-col md:items-end md:justify-start',
          showRoomsAction ? 'justify-between' : 'justify-end'
        )}
      >
        {reservePriceSlot && (
          <div className="flex min-w-0 flex-col items-start text-left md:items-end md:text-right">
            {isPriceLoading ? (
              <>
                <Skeleton aria-hidden="true" className="h-4 w-10 rounded-sm sm:w-12" />
                <Skeleton aria-hidden="true" className="mt-1 h-9 w-28 rounded-md sm:w-36" />
                <Skeleton aria-hidden="true" className="mt-1 h-4 w-20 rounded-sm sm:w-24" />
              </>
            ) : (
              <>
                <span className={cn(HOTEL_PAGE_META_TEXT, 'font-medium tracking-wide capitalize')}>
                  {t('from')}
                </span>
                <div className="-mt-1 flex items-baseline gap-1">
                  <span className="text-foreground text-3xl font-bold tracking-tight break-words tabular-nums">
                    {formattedPrice ?? `${currency} ${priceFrom}`}
                  </span>
                </div>
                <span className={cn(HOTEL_PAGE_META_TEXT, 'font-medium')}>
                  {t('totalFor', { count: totalNights })}
                </span>
              </>
            )}
          </div>
        )}
        {showRoomsAction && (
          <Button
            size="lg"
            className="h-12 min-w-[140px] rounded-xl shadow-sm md:min-w-[160px]"
            onClick={onShowRooms}
          >
            {t('viewRooms')}
          </Button>
        )}
      </div>
    </article>
  )
}

export default HotelPageHeader
