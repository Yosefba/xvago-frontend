'use client'

import React from 'react'
import { Building2, Hotel, Landmark, MapPin, MapPinned, Plane, TrainFront } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SearchOption } from './types'
import { cn } from '@/lib/utils'

interface SearchResultItemProps {
  option: SearchOption
  onClick?: () => void
  isRecent?: boolean
}

const iconClassName = 'h-4 w-4'

const getGooglePlaceIcon = (placeTypes?: string[]) => {
  const types = new Set(placeTypes ?? [])

  if (types.has('lodging')) return <Hotel className={iconClassName} />
  if (types.has('airport')) return <Plane className={iconClassName} />
  if (types.has('tourist_attraction')) {
    return <Landmark className={iconClassName} />
  }
  if (
    types.has('train_station') ||
    types.has('subway_station') ||
    types.has('transit_station') ||
    types.has('bus_station')
  ) {
    return <TrainFront className={iconClassName} />
  }
  if (
    types.has('locality') ||
    types.has('country') ||
    types.has('administrative_area_level_1') ||
    types.has('administrative_area_level_2') ||
    types.has('postal_town')
  ) {
    return <MapPinned className={iconClassName} />
  }

  return <Building2 className={iconClassName} />
}

export const SearchResultItem: React.FC<SearchResultItemProps> = ({ option, onClick }) => {
  const isHotel = option.type === 'hotel'
  const isPopularDestination = option.type === 'popular_destination'
  const isGooglePlace = option.type === 'google_place'
  const resultIcon = isHotel ? (
    <Hotel className={iconClassName} />
  ) : isGooglePlace ? (
    getGooglePlaceIcon(option.placeTypes)
  ) : (
    <MapPin className={iconClassName} />
  )

  // Get the display name based on option type
  const displayName = isPopularDestination ? option.destinationLocalized : option.name
  const metadata = isHotel ? (
    <>
      <MapPin className="h-3.5 w-3.5" />
      <span className="text-muted-foreground text-xs">{option.regionName || 'Hotel'}</span>
    </>
  ) : isGooglePlace ? (
    option.secondaryText && <span className="truncate">{option.secondaryText}</span>
  ) : (
    !isPopularDestination &&
    option.country_name && (
      <Badge variant="secondary" className="h-5 text-xs">
        {option.country_name}
      </Badge>
    )
  )

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2',
        'transition-colors duration-150',
        'hover:bg-muted active:bg-accent/80'
      )}
    >
      {/* Icon Container */}
      <div
        className={cn(
          'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full',
          'bg-muted text-muted-foreground'
        )}
      >
        {resultIcon}
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-foreground text-md truncate leading-5">{displayName}</p>

        <div className="text-muted-foreground flex min-w-0 items-center text-sm leading-4">
          {metadata}
        </div>
      </div>
    </div>
  )
}
