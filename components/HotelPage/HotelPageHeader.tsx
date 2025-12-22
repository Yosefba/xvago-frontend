'use client'

import { useTranslations } from 'next-intl'
import { Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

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
  currency = 'EUR',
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
  const getCurrencySymbol = (currencyCode: string) => {
    const symbols: Record<string, string> = {
      EUR: '€',
      USD: '$',
      GBP: '£',
      JPY: '¥',
      CHF: 'CHF',
      CAD: 'CA$',
      AUD: 'A$',
    }
    return symbols[currencyCode] || currencyCode
  }

  const formatPrice = (price: number, currencyCode: string) => {
    const symbol = getCurrencySymbol(currencyCode)
    const formattedNumber = price.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
    return { symbol, formattedNumber }
  }

  return (
    <article
      aria-label={`Hotel: ${name}`}
      className={cn(
        'relative flex w-full max-w-[1400px] flex-col justify-between gap-7 rounded-3xl bg-neutral-100 p-5 transition-all duration-300 md:flex-row md:items-center md:gap-6 md:rounded-xl md:py-8 md:shadow-none lg:py-10'
      )}
    >
      <div className="flex-1">
        {/* Rating */}
        <div
          className="mb-3 flex items-center gap-0.5"
          role="img"
          aria-label={`${rating} star rating`}
        >
          {[...Array(rating)].map((_, i) => (
            <Star
              key={i}
              className="h-4 w-4 fill-orange-400 text-orange-400 transition-transform hover:scale-110 sm:h-[18px] sm:w-[18px] dark:fill-orange-300 dark:text-orange-300"
            />
          ))}
        </div>

        {/* Title & Eco Badge */}
        <div className="mb-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <h2 className="text-foreground text-[22px] leading-[1.2] font-semibold tracking-tight sm:text-[26px] md:text-[30px]">
            {name}
          </h2>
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
          <span className="text-foreground text-[14px] font-medium sm:text-[15px]">{address}</span>
          <span className="text-muted-foreground hidden text-[14px] sm:block sm:text-[15px]">
            •
          </span>
          <button
            onClick={e => {
              e.stopPropagation()
              onShowMap?.()
            }}
            className="group text-primary hover:text-primary/90 focus-visible:outline-primary relative cursor-pointer text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[15px]"
          >
            {t('showOnMap')}
            <span className="bg-primary absolute bottom-[-2px] left-0 h-[2px] w-0 transition-all duration-200 group-hover:w-full" />
          </button>
        </div>
      </div>

      {/* Right Action Section */}
      <div className="flex w-full flex-row items-end justify-between gap-4 md:w-auto md:flex-col md:justify-start">
        {priceFrom && !isPriceLoading && (
          <div className="flex flex-col items-start md:items-end">
            <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              {t('from')}
            </span>
            <div className="-mt-1 flex items-baseline gap-1">
              <span className="text-primary text-3xl font-bold">
                {formatPrice(priceFrom, currency).symbol}
              </span>
              <span className="text-primary text-3xl font-bold">
                {formatPrice(priceFrom, currency).formattedNumber}
              </span>
            </div>
            <span className="text-muted-foreground text-xs font-medium">
              {t('totalFor', { count: totalNights })}
            </span>
          </div>
        )}
        {onShowRooms && (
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
