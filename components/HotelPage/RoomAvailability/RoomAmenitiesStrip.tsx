'use client'

import * as React from 'react'
import { useLocale } from 'next-intl'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { getDirection } from '@/i18n/shared'

export interface RoomAmenitiesStripProps {
  amenities: Array<{ value: string; name: string }>
  title?: string
  className?: string
}

export function RoomAmenitiesStrip({ amenities, title, className }: RoomAmenitiesStripProps) {
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const locale = useLocale()
  const [hasOverflow, setHasOverflow] = React.useState(false)
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  const isRtl = getDirection(locale) === 'rtl'

  const scrollByAmount = React.useCallback(
    (direction: 'prev' | 'next') => {
      if (amenities.length === 0) return
      const node = scrollerRef.current
      if (!node) return

      const delta = 260
      const sign = isRtl ? -1 : 1
      const amount = direction === 'next' ? delta * sign : -delta * sign
      node.scrollBy({ left: amount, behavior: 'smooth' })
    },
    [amenities.length, isRtl]
  )

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  const updateScrollState = React.useCallback(() => {
    if (amenities.length === 0) {
      setHasOverflow(false)
      setCanScrollPrev(false)
      setCanScrollNext(false)
      return
    }

    const node = scrollerRef.current
    if (!node) return

    const maxScrollLeft = Math.max(0, node.scrollWidth - node.clientWidth)
    const epsilon = 2

    const isOverflowing = maxScrollLeft > epsilon
    setHasOverflow(isOverflowing)

    if (!isOverflowing) {
      setCanScrollPrev(false)
      setCanScrollNext(false)
      return
    }

    setCanScrollPrev(node.scrollLeft > epsilon)
    setCanScrollNext(node.scrollLeft < maxScrollLeft - epsilon)
  }, [amenities.length])

  React.useEffect(() => {
    updateScrollState()
    const node = scrollerRef.current
    if (!node) return

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState()
    })

    resizeObserver.observe(node)
    node.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    return () => {
      resizeObserver.disconnect()
      node.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [amenities.length, updateScrollState])

  if (amenities.length === 0) return null

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          {title ? <div className="text-muted-foreground text-sm font-semibold">{title}</div> : null}
        </div>
        <div
          className={cn(
            'bg-muted/60 hidden items-center gap-1 rounded-full p-1 md:flex',
            !hasOverflow && 'invisible opacity-0'
          )}
        >
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground hover:bg-background/80 focus-visible:ring-ring flex h-8 w-8 items-center justify-center rounded-full transition-all duration-150 focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-0"
            onClick={() => scrollByAmount('prev')}
            disabled={!canScrollPrev}
            aria-label="Scroll amenities backward"
          >
            <PrevIcon className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="text-muted-foreground hover:text-foreground hover:bg-background/80 focus-visible:ring-ring flex h-8 w-8 items-center justify-center rounded-full transition-all duration-150 focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-0"
            onClick={() => scrollByAmount('next')}
            disabled={!canScrollNext}
            aria-label="Scroll amenities forward"
          >
            <NextIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div
          className={cn(
            'from-background pointer-events-none absolute inset-y-0 start-0 w-10 to-transparent transition-opacity duration-150',
            isRtl ? 'bg-linear-to-l' : 'bg-linear-to-r',
            canScrollPrev ? 'opacity-100' : 'opacity-0'
          )}
        />
        <div
          className={cn(
            'from-background pointer-events-none absolute inset-y-0 end-0 w-10 to-transparent transition-opacity duration-150',
            isRtl ? 'bg-linear-to-r' : 'bg-linear-to-l',
            canScrollNext ? 'opacity-100' : 'opacity-0'
          )}
        />

        <div
          ref={scrollerRef}
          className={cn(
            'flex gap-2 overflow-x-auto px-1 py-1',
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
    </div>
  )
}
