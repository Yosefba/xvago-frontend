'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { getAmenityGroupIcon } from '../../utils/amenityIconMapping'

interface AmenityGroup {
  groupName: string
  groupNameKey?: string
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
      className="bg-card text-card-foreground border-border/70 rounded-4xl border px-5 py-6 sm:px-8 sm:py-8"
    >
      <div className="flex items-center justify-between gap-3 pb-2 sm:pb-3">
        <h2 className="text-foreground text-xl font-semibold tracking-tight sm:text-2xl">
          {t('title')}
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3">
        {amenities.map((group, groupIndex) => {
          const GroupIcon = getAmenityGroupIcon(group.groupNameKey ?? group.groupName)
          return (
            <article
              key={`${group.groupNameKey ?? group.groupName}-${groupIndex}`}
              className="space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <GroupIcon className="text-foreground/80 h-[17px] w-[17px] shrink-0" />
                <h3 className="text-foreground text-[15px] leading-tight font-semibold sm:text-base">
                  {group.groupName}
                </h3>
              </div>
              <ul className="space-y-2">
                {group.features.map((feature, featureIndex) => (
                  <li
                    key={`${feature}-${featureIndex}`}
                    className="text-foreground/90 flex items-start gap-2.5 text-[15px] leading-7"
                  >
                    <span className="bg-foreground/35 mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default HotelAmenities
