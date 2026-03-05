'use client'

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Star, Heart, MapPin } from 'lucide-react'
import { FavoriteHotel } from '../../lib/api/favorites'
import { useFavorites } from '../../contexts/FavoritesContext'
import { useRouter } from '@/i18n/routing'
import { useSearch } from '@/contexts/SearchContext'
import { RoomOccupancyConfig } from '@/types/general'
import { slugify } from '@/lib/slugify'

interface FavoriteHotelCardProps {
  favorite: FavoriteHotel
  onRemove: () => void
}

export function FavoriteHotelCard({ favorite, onRemove }: FavoriteHotelCardProps) {
  const t = useTranslations('favorites')
  const { toggleFavorite } = useFavorites()
  const router = useRouter()
  const { getCheckInString, getCheckOutString, occupancy } = useSearch()
  const { hotel } = favorite

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await toggleFavorite(hotel.hid)
    onRemove()
  }

  const handleCardClick = () => {
    const params = new URLSearchParams()
    const checkIn = getCheckInString()
    const checkOut = getCheckOutString()
    if (checkIn) params.set('checkIn', checkIn)
    if (checkOut) params.set('checkOut', checkOut)

    const serializeOccupancy = (config: RoomOccupancyConfig) =>
      config
        .map(room => {
          const childrenPart = room.children?.length ? room.children.join('.') : ''
          return childrenPart ? `${room.adults}-${childrenPart}` : `${room.adults}`
        })
        .join('|')

    const guestsParam = serializeOccupancy(occupancy)
    if (guestsParam) params.set('guests', guestsParam)

    const slug = slugify(hotel.name || `${hotel.hid}`)
    const sluggedId = `${slug}-${hotel.hid}`

    const qs = params.toString()
    const fullQs = hotel.name
      ? qs
        ? `${qs}&hotelName=${encodeURIComponent(hotel.name)}`
        : `hotelName=${encodeURIComponent(hotel.name)}`
      : qs
    router.push(fullQs ? `/hotels/${sluggedId}?${fullQs}` : `/hotels/${sluggedId}`)
  }

  return (
    <Card
      className="group bg-background flex h-full cursor-pointer flex-col gap-1 overflow-hidden rounded-4xl border-none p-3 shadow-none transition-all duration-300 ease-in-out"
      onClick={handleCardClick}
    >
      <div className="relative aspect-5/4 w-full shrink-0 overflow-hidden">
        <Image
          src={
            hotel.mainImage?.replace('{size}', 'x500') ||
            hotel.images[0]?.replace('{size}', 'x500') ||
            '/placeholder.jpg'
          }
          alt={hotel.name}
          fill
          sizes="(max-width: 768px) 100vw, 400px"
          unoptimized
          className="rounded-3xl object-cover transition-transform duration-300"
          loading="lazy"
        />
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleToggleFavorite}
                variant="secondary"
                size="icon"
                className="absolute top-3 right-3 z-10 h-10 w-10 rounded-full shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-110"
                aria-label={t('remove')}
              >
                <Heart className="fill-destructive text-destructive h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('remove')}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <CardContent className="my-0 flex min-h-0 flex-1 flex-col justify-between p-2">
        <div className="min-h-0 flex-1 space-y-2">
          {hotel.starRating > 0 && (
            <div className="flex items-center gap-0.5">
              {[...Array(hotel.starRating)].map((_, i) => (
                <Star
                  key={i}
                  className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
                />
              ))}
            </div>
          )}

          <h3 className="text-foreground line-clamp-2 text-lg leading-snug font-semibold">
            {hotel.name}
          </h3>

          <div className="space-y-1">
            <div className="flex items-start gap-1.5">
              <MapPin className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-muted-foreground line-clamp-2 flex-1 text-sm">{hotel.address}</p>
            </div>

            {hotel.region && (
              <p className="text-muted-foreground line-clamp-1 pl-5 text-sm">
                {hotel.region.name}, {hotel.region.countryCode}
              </p>
            )}
          </div>
        </div>

        <div className="mt-auto flex justify-end pt-3">
          <p className="text-muted-foreground text-xs">
            {t('addedOn', {
              date: new Date(favorite.favoritedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }),
            })}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
