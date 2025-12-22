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
    <section ref={amenitiesRef} className="bg-card text-card-foreground flex h-full flex-col rounded-[60px] border p-8">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="space-y-1">
          <p className="text-foreground text-lg font-semibold tracking-tight">{t('title')}</p>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-y-8 pt-2 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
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
