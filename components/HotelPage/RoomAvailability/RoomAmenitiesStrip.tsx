'use client'

import * as React from 'react'
import { useLocale } from 'next-intl'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { getDirection } from '@/i18n/shared'

export interface RoomAmenitiesStripProps {
  amenities: Array<{ value: string; name: string }>
  className?: string
}

export function RoomAmenitiesStrip({ amenities, className }: RoomAmenitiesStripProps) {
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const locale = useLocale()

  const isRtl = getDirection(locale) === 'rtl'

  const scrollByAmount = React.useCallback(
    (direction: 'prev' | 'next') => {
      const node = scrollerRef.current
      if (!node) return

      const delta = 260
      const sign = isRtl ? -1 : 1
      const amount = direction === 'next' ? delta * sign : -delta * sign
      node.scrollBy({ left: amount, behavior: 'smooth' })
    },
    [isRtl]
  )

  if (amenities.length === 0) return null

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  return (
    <div className={cn('relative', className)}>
      <div className="from-background pointer-events-none absolute inset-y-0 left-0 w-10 bg-linear-to-r to-transparent" />
      <div className="from-background pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l to-transparent" />

      <button
        type="button"
        className={cn(
          'bg-background/80 text-foreground border-border hover:bg-background focus-visible:ring-ring absolute top-1/2 start-1 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm',
          'focus-visible:ring-2 focus-visible:outline-none md:flex'
        )}
        onClick={() => scrollByAmount('prev')}
        aria-label="Scroll amenities backward"
      >
        <PrevIcon className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        className={cn(
          'bg-background/80 text-foreground border-border hover:bg-background focus-visible:ring-ring absolute top-1/2 end-1 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm',
          'focus-visible:ring-2 focus-visible:outline-none md:flex'
        )}
        onClick={() => scrollByAmount('next')}
        aria-label="Scroll amenities forward"
      >
        <NextIcon className="h-4 w-4" aria-hidden="true" />
      </button>

      <div
        ref={scrollerRef}
        className={cn(
          'flex gap-2 overflow-x-auto px-10 py-1',
          '[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        )}
      >
        {amenities.map(a => (
          <div
            key={a.value}
            className="border-border bg-muted text-foreground shrink-0 rounded-full border px-3 py-1 text-sm font-medium"
          >
            {a.name}
          </div>
        ))}
      </div>
    </div>
  )
}
