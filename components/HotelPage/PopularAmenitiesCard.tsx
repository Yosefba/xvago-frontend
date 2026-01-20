'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { getAmenityIcon } from '@/utils/amenityIconMapping'
import { HotelPageDto } from '@/lib/api/hotels'

const MAX_PREVIEW_AMENITIES = 5

type PopularAmenitiesCardProps = {
  amenities: HotelPageDto['amenities']
  onSeeAll: () => void
}

const PopularAmenitiesCard: React.FC<PopularAmenitiesCardProps> = ({ amenities, onSeeAll }) => {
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
    <div className="bg-card text-card-foreground flex h-full flex-col rounded-[60px] border p-8">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="space-y-1">
          <p className="text-foreground text-lg font-semibold tracking-tight">{t('title')}</p>
          <p className="text-muted-foreground text-sm">{t('subtitle')}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 py-2">
        {preview.map((amenity, index) => {
          const Icon = getAmenityIcon(amenity)
          return (
            <div
              key={`${amenity}-${index}`}
              className="text-muted-foreground hover:bg-muted/70 hover:text-foreground flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors"
            >
              <Icon className="text-primary h-5 w-5" />
              <span className="text-sm font-medium">{amenity}</span>
            </div>
          )
        })}
      </div>

      <Button
        variant="secondary"
        size={'lg'}
        className="mt-3 w-full rounded-lg text-sm font-semibold"
        onClick={onSeeAll}
      >
        {t('all', { count: total })}
      </Button>
    </div>
  )
}

export default PopularAmenitiesCard
