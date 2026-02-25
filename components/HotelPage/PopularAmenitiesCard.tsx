'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { getAmenityIcon } from '@/utils/amenityIconMapping'
import { HotelPageDto } from '@/lib/api/hotels'
import { cn } from '@/lib/utils'

const MAX_PREVIEW_AMENITIES = 5

type PopularAmenitiesCardProps = {
  amenities: HotelPageDto['amenities']
  onSeeAll: () => void
  variant?: 'embedded' | 'standalone'
}

const PopularAmenitiesCard: React.FC<PopularAmenitiesCardProps> = ({
  amenities,
  onSeeAll,
  variant = 'embedded',
}) => {
  const t = useTranslations('hotel.amenities')
  if (!amenities || amenities.length === 0) return null

  const preview: string[] = []
  for (const group of amenities) {
    for (const feature of group.features) {
      if (preview.length < MAX_PREVIEW_AMENITIES) {
        preview.push(feature)
      } else {
        break
      }
    }
    if (preview.length >= MAX_PREVIEW_AMENITIES) break
  }

  const total = amenities.reduce((acc, group) => acc + group.features.length, 0)

  return (
    <div
      className={cn(
        'text-card-foreground flex h-full flex-col',
        variant === 'standalone' && 'bg-card rounded-4xl border p-8'
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="space-y-1">
          <p className="text-foreground text-base font-semibold tracking-tight">{t('title')}</p>
          <p className="text-muted-foreground text-xs leading-relaxed">{t('subtitle')}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 py-2">
        {preview.map((amenity, index) => {
          const Icon = getAmenityIcon(amenity)
          return (
            <div
              key={`${amenity}-${index}`}
              className="text-foreground/90 hover:text-foreground flex items-center gap-3 py-1.5 transition-colors"
            >
              <Icon className="text-primary h-4 w-4 shrink-0" />
              <span className="text-sm font-medium">{amenity}</span>
            </div>
          )
        })}
      </div>

      <Button
        variant={variant === 'embedded' ? 'ghost' : 'secondary'}
        size={variant === 'embedded' ? 'default' : 'lg'}
        className={cn(
          'mt-2 text-sm font-semibold',
          variant === 'embedded'
            ? 'text-primary hover:text-primary/90 h-auto w-fit justify-start px-0 hover:bg-transparent'
            : 'w-full rounded-lg'
        )}
        onClick={onSeeAll}
      >
        {t('all', { count: total })}
      </Button>
    </div>
  )
}

export default PopularAmenitiesCard
