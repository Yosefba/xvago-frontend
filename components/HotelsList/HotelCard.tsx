'use client'

import { memo } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Utensils } from 'lucide-react'
import { HotelDto } from '@/lib/api/hotels'
import HotelImageGallery from './HotelImageGallery'
import { useFavorites } from '@/contexts/FavoritesContext'
import { NotoEmoji } from '../ui/NotoEmoji'
import { formatCurrency } from '@/lib/currency/display'

interface HotelCardProps {
  hotel: HotelDto
  onClick: (hid: number) => void
}

export const HotelCard = memo(
  function HotelCard({ hotel, onClick }: HotelCardProps) {
    const t = useTranslations('hotel.rooms')
    const locale = useLocale()
    const { isFavorite, toggleFavorite } = useFavorites()
    const formattedPrice = formatCurrency(hotel.showPrice, hotel.showCurrency, locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
      currencyDisplay: 'code',
    })

    const handleToggleFavorite = async () => {
      await toggleFavorite(hotel.hid)
    }

    return (
      <Card className="bg-card border-border/70 relative mx-1 mb-2 flex h-auto flex-col gap-0 overflow-hidden rounded-3xl border py-0 shadow-xs transition-shadow duration-200 ease-out hover:shadow-sm md:h-80 md:flex-row">
        <HotelImageGallery
          hotel={hotel}
          isFavorite={isFavorite(hotel.hid)}
          onToggleFavorite={handleToggleFavorite}
          onHotelClick={onClick}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <CardContent className="flex-1 p-4 pb-0">
            {/* Header section with stars, name, and address */}
            <div className="mb-3 flex flex-col items-start justify-between gap-2 sm:flex-row sm:gap-0">
              <div className="min-w-0 flex-1">
                {/* Star rating */}
                <div className="mb-1 flex items-center gap-0.5">
                  {[...Array(hotel.starRating)].map((_, i) => (
                    <NotoEmoji
                      key={i}
                      emoji="⭐"
                      size={16}
                      className="drop-shadow-[0_0_0.5px_rgba(0,0,0,1)]"
                    />
                  ))}
                </div>

                {/* Hotel name */}
                <h3 className="text-foreground mb-1 text-xl font-semibold tracking-tight">
                  <button
                    type="button"
                    onClick={() => onClick(hotel.hid)}
                    aria-label={`Open ${hotel.name} hotel page`}
                    className="hover:text-primary focus-visible:outline-primary cursor-pointer rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {hotel.name}
                  </button>
                </h3>

                {/* Address */}
                <p className="text-muted-foreground mb-0.5 text-sm">{hotel.address}</p>

                {/* Distance */}
                {hotel.distanceToCenter && (
                  <p className="text-muted-foreground text-sm">
                    {hotel.distanceToCenter < 1000
                      ? `${hotel.distanceToCenter}m from city center`
                      : `${(hotel.distanceToCenter / 1000).toFixed(1)}km from city center`}
                  </p>
                )}
              </div>

              {/* Review section (placeholder) */}
              <div className="flex w-full flex-row items-center justify-between gap-1 sm:ml-2 sm:w-auto sm:flex-col sm:items-end sm:justify-start sm:gap-0.5">
                <div className="mb-0.5 flex items-center gap-0.5">
                  <div className="flex gap-0.5">{/* Review scores placeholder */}</div>
                </div>
                <p className="text-muted-foreground mb-0.5 text-sm font-semibold">
                  {/* Review count placeholder */}
                </p>
              </div>
            </div>

            {/* Amenities/Features */}
            <div className="mb-3 flex flex-wrap gap-1">
              {hotel.features.slice(0, 5).map((feature, index) => (
                <div
                  key={index}
                  className="bg-muted text-muted-foreground hover:bg-muted/80 flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors"
                >
                  {feature}
                </div>
              ))}
            </div>
          </CardContent>

          {/* Room details and pricing section */}
          <div className="border-border/70 mt-auto flex flex-col border-t lg:flex-row">
            {/* Room details */}
            <div className="border-border/70 flex-1 border-b p-4 lg:border-r lg:border-b-0">
              <p className="text-foreground mb-1 text-sm font-semibold capitalize">
                {hotel.showRoomName}
              </p>
              <p className="text-muted-foreground mb-1 text-sm capitalize">
                {hotel.showBeddingType}
              </p>
              {hotel.showMeal && (
                <div className="mb-1 flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Utensils size={14} />
                  <p className="text-sm font-medium">{hotel.showMeal}</p>
                </div>
              )}
              {hotel.freeCancellation && (
                <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  ✓ {t('rate.freeCancellation')}
                </p>
              )}
            </div>

            {/* Pricing and CTA */}
            <div className="bg-muted/20 flex w-full flex-row items-center justify-between gap-3 p-4 sm:flex-col sm:items-end sm:gap-2 lg:w-52">
              <div className="text-left sm:text-right">
                <h4 className="text-foreground mb-0.5 text-xl font-semibold tracking-tight">
                  {formattedPrice}
                </h4>
                <p className="text-muted-foreground text-xs font-medium">
                  {/* Price details placeholder */}
                </p>
              </div>
              <Button
                onClick={() => onClick(hotel.hid)}
                className="w-auto rounded-xl px-5 py-5 text-sm font-semibold transition-colors duration-150 sm:w-full sm:px-6 sm:text-base"
              >
                {t('card.showAllRooms')}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    )
  },
  (prevProps, nextProps) => {
    // Only re-render if the hotel ID changes
    return prevProps.hotel.hid === nextProps.hotel.hid
  }
)
