'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { getAmenityIcon } from '@/utils/amenityIconMapping'
import { HotelPageDto } from '@/lib/api/hotels'
import { cn } from '@/lib/utils'
import {
  HOTEL_PAGE_BODY_TEXT,
  HOTEL_PAGE_EMBEDDED_TITLE,
  HOTEL_PAGE_META_TEXT,
  HOTEL_PAGE_SECTION_TITLE,
} from './sectionStyles'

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

  const TitleTag = variant === 'embedded' ? 'h3' : 'h2'

  return (
    <section
      className={cn(
        'flex h-full flex-col',
        variant === 'standalone' && 'bg-card rounded-4xl border p-6 sm:p-7 lg:p-8'
      )}
    >
      <header className="mb-4 space-y-1">
        <TitleTag className={variant === 'embedded' ? HOTEL_PAGE_EMBEDDED_TITLE : HOTEL_PAGE_SECTION_TITLE}>
          {t('title')}
        </TitleTag>
        <p className={HOTEL_PAGE_META_TEXT}>{t('subtitle')}</p>
      </header>

      <div className="flex flex-1 flex-col gap-1.5">
        {preview.map((amenity, index) => {
          const Icon = getAmenityIcon(amenity)
          return (
            <div
              key={`${amenity}-${index}`}
              className="text-foreground/90 hover:text-foreground flex items-center gap-3 py-1.5 transition-colors"
            >
              <Icon className="text-primary h-4 w-4 shrink-0" />
              <span className={cn(HOTEL_PAGE_BODY_TEXT, 'font-medium')}>{amenity}</span>
            </div>
          )
        })}
      </div>

      <Button variant="secondary" size="lg" className="mt-2 w-full" onClick={onSeeAll}>
        {t('all')}
      </Button>
    </section>
  )
}

export default PopularAmenitiesCard
