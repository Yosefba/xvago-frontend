'use client'

import { memo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Wifi, Car, Utensils, Accessibility } from 'lucide-react'
import { HotelDto } from '@/lib/api/hotels'
import HotelImageGallery from './HotelImageGallery'
import { useFavorites } from '@/contexts/FavoritesContext'
import { NotoEmoji } from '../ui/NotoEmoji'

interface HotelCardProps {
  hotel: HotelDto
  onClick: (hid: number) => void
}

export const HotelCard = memo(
  function HotelCard({ hotel, onClick }: HotelCardProps) {
    const { isFavorite, toggleFavorite } = useFavorites()

    const handleToggleFavorite = async () => {
      await toggleFavorite(hotel.hid)
    }

    const getAmenityIcon = (amenity: string) => {
      switch (amenity) {
        case 'wifi':
          return <Wifi size={16} />
        case 'parking':
          return <Car size={16} />
        case 'restaurant':
          return <Utensils size={16} />
        case 'accessible':
          return <Accessibility size={16} />
        default:
          return null
      }
    }

    return (
      <Card className="relative mx-1 mb-2 flex h-auto flex-col gap-0 overflow-hidden rounded-4xl border py-0 shadow-xs transition-all duration-300 ease-in-out md:h-80 md:flex-row">
        <HotelImageGallery
          hotel={hotel}
          isFavorite={isFavorite(hotel.hid)}
          onToggleFavorite={handleToggleFavorite}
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
                <h3 className="text-foreground mb-1 text-xl font-bold tracking-tight">
                  {hotel.name}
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
            <div className="mb-3 flex flex-wrap gap-1.5">
              {hotel.features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-0.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-sky-600 transition-all duration-200 hover:-translate-y-px hover:bg-sky-100 dark:bg-sky-950/30 dark:text-sky-400 dark:hover:bg-sky-950/50"
                >
                  {getAmenityIcon(feature)}
                </div>
              ))}
            </div>
          </CardContent>

          {/* Room details and pricing section */}
          <div className="border-border mt-auto flex flex-col border-t lg:flex-row">
            {/* Room details */}
            <div className="border-border flex-1 border-b p-4 lg:border-r lg:border-b-0">
              <p className="text-foreground mb-1 text-sm font-bold capitalize">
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
                  ✓ Free Cancellation
                </p>
              )}
            </div>

            {/* Pricing and CTA */}
            <div className="flex w-full flex-row items-center justify-between gap-3 p-4 sm:flex-col sm:items-end sm:gap-2 lg:w-52">
              <div className="text-left sm:text-right">
                <h4 className="text-foreground mb-0.5 text-xl font-bold tracking-tight">
                  {hotel.showCurrency} {hotel.showPrice}
                </h4>
                <p className="text-muted-foreground text-xs font-medium">
                  {/* Price details placeholder */}
                </p>
              </div>
              <Button
                onClick={() => onClick(hotel.hid)}
                className="w-auto rounded-2xl px-5 py-5 text-sm font-semibold transition-all duration-200 sm:w-full sm:px-6 sm:text-base"
              >
                Show all rooms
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
