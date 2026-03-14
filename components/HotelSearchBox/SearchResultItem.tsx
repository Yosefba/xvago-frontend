'use client'

import React from 'react'
import { Hotel, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SearchOption } from './types'
import { cn } from '@/lib/utils'

interface SearchResultItemProps {
  option: SearchOption
  onClick?: () => void
  isRecent?: boolean
}

export const SearchResultItem: React.FC<SearchResultItemProps> = ({ option, onClick }) => {
  const isHotel = option.type === 'hotel'
  const isPopularDestination = option.type === 'popular_destination'

  // Get the display name based on option type
  const displayName = isPopularDestination ? option.destinationLocalized : option.name

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-lg p-1',
        'transition-colors duration-150',
        'hover:bg-accent active:bg-accent/80'
      )}
    >
      {/* Icon Container */}
      <div
        className={cn(
          'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg',
          'bg-primary/10 text-primary'
        )}
      >
        {isHotel ? <Hotel className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className="text-foreground truncate text-sm font-medium">{displayName}</p>

        <div className="mt-1 flex items-center gap-1.5">
          {isHotel ? (
            <>
              <MapPin className="h-3.5 w-3.5" />
              <span className="text-muted-foreground text-xs">{option.regionName || 'Hotel'}</span>
            </>
          ) : (
            !isPopularDestination &&
            option.country_name && (
              <Badge variant="secondary" className="h-5 text-xs">
                {option.country_name}
              </Badge>
            )
          )}
        </div>
      </div>
    </div>
  )
}
