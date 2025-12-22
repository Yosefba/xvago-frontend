'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { getAmenityIcon } from '../../utils/amenityIconMapping'

interface AmenityGroup {
  groupName: string
  features: string[]
}

interface HotelAmenitiesProps {
  amenities: AmenityGroup[]
  amenitiesRef?: React.Ref<HTMLDivElement>
}

const HotelAmenities: React.FC<HotelAmenitiesProps> = ({ amenities, amenitiesRef }) => {
  const t = useTranslations('hotel.allAmenities')
  if (!amenities || amenities.length === 0) {
    return null
  }

  return (
    <section
      ref={amenitiesRef}
      className="border-border bg-background/60 rounded-2xl border px-6 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10"
    >
      <header className="mb-6">
        <h2 className="text-foreground text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
          {t('title')}
        </h2>
      </header>

      <div className="grid grid-cols-1 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
        {amenities.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-5">
            <h3 className="text-foreground text-xs font-semibold tracking-[0.2em] uppercase">
              {group.groupName}
            </h3>
            <div className="space-y-3">
              {group.features.map((feature, featureIndex) => {
                const Icon = getAmenityIcon(feature)
                return (
                  <div
                    key={featureIndex}
                    className="text-foreground flex items-center gap-3 text-sm font-medium"
                  >
                    <div className="text-primary bg-primary/10 flex h-7 w-7 items-center justify-center rounded-full">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="leading-relaxed">{feature}</span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HotelAmenities
