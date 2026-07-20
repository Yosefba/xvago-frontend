'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import useEmblaCarousel from 'embla-carousel-react'
import type { EmblaOptionsType } from 'embla-carousel'
import { ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { useLocale } from 'next-intl'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { getDirection } from '@/i18n/shared'
import type { Destination } from '@/hooks/usePopularDestinations'
import { useIsMobile } from '@/hooks/use-mobile'

export type CarouselDensity = 'regular' | 'compact'

interface PopularDestinationsCarouselProps {
  destinations: Destination[]
  title: string
  density?: CarouselDensity
  /** Optional click handler for when a destination card is clicked */
  onDestinationClick?: (destination: Destination) => void
}

export function PopularDestinationsCarousel({
  destinations,
  title,
  density = 'regular',
  onDestinationClick,
}: PopularDestinationsCarouselProps) {
  const locale = useLocale()
  const direction = getDirection(locale)
  const isRtl = direction === 'rtl'
  const isMobile = useIsMobile()
  const carouselRootRef = useRef<HTMLDivElement>(null)

  const carouselOptions: EmblaOptionsType = useMemo(
    () => ({
      loop: false,
      align: 'start',
      skipSnaps: false,
      dragFree: true,
      direction,
    }),
    [direction]
  )

  const [emblaRef, emblaApi] = useEmblaCarousel(carouselOptions)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [isCarouselInView, setIsCarouselInView] = useState(false)
  const [loadedSlideIndexes, setLoadedSlideIndexes] = useState<Set<number>>(() => new Set())

  const eagerImageCount = isMobile ? 2 : 4
  const carouselImageQuality = 60
  const destinationsKey = useMemo(
    () =>
      destinations
        .map(destination => destination.placeId || destination.id || destination.destination)
        .join('|'),
    [destinations]
  )

  useEffect(() => {
    const element = carouselRootRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      entries => {
        setIsCarouselInView(entries.some(entry => entry.isIntersecting))
      },
      { rootMargin: '160px 0px' }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [])

  const syncCarouselState = useCallback(() => {
    if (!emblaApi) return

    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())

    if (!isCarouselInView) return

    const visibleSlideIndexes = emblaApi.slidesInView()
    const lastIndex = destinations.length - 1

    setLoadedSlideIndexes(prev => {
      const next = new Set(prev)
      for (let i = 0; i < Math.min(eagerImageCount, destinations.length); i += 1) {
        next.add(i)
      }
      for (const index of visibleSlideIndexes) {
        next.add(index)
      }
      if (!emblaApi.canScrollNext()) {
        next.add(lastIndex)
        if (lastIndex > 0) {
          next.add(lastIndex - 1)
        }
      }
      return next
    })
  }, [destinations.length, eagerImageCount, emblaApi, isCarouselInView])

  useEffect(() => {
    setLoadedSlideIndexes(new Set())
  }, [destinationsKey])

  useEffect(() => {
    if (!emblaApi || !isCarouselInView) return
    syncCarouselState()
  }, [emblaApi, isCarouselInView, syncCarouselState])

  useEffect(() => {
    if (!emblaApi) return

    requestAnimationFrame(() => {
      syncCarouselState()
    })

    emblaApi.on('select', syncCarouselState)
    emblaApi.on('reInit', syncCarouselState)
    emblaApi.on('scroll', syncCarouselState)

    return () => {
      emblaApi.off('select', syncCarouselState)
      emblaApi.off('reInit', syncCarouselState)
      emblaApi.off('scroll', syncCarouselState)
    }
  }, [emblaApi, syncCarouselState])

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext()
  }, [emblaApi])

  if (destinations.length === 0) return null

  const showLeftShadow = isRtl ? canScrollNext : canScrollPrev
  const showRightShadow = isRtl ? canScrollPrev : canScrollNext
  const cardSizeClass =
    density === 'compact'
      ? 'aspect-square basis-[72%] sm:basis-[44%] md:basis-[40%] lg:basis-[36%] xl:basis-[32%]'
      : 'aspect-square basis-[78%] sm:basis-[48%] md:basis-[38%] lg:basis-[32%] xl:basis-[28%]'
  const imageSizes =
    density === 'compact'
      ? '(max-width: 640px) 72vw, (max-width: 768px) 44vw, (max-width: 1024px) 40vw, (max-width: 1280px) 36vw, 32vw'
      : '(max-width: 640px) 78vw, (max-width: 768px) 48vw, (max-width: 1024px) 38vw, (max-width: 1280px) 32vw, 28vw'
  const navButtonClassName =
    'inline-flex cursor-pointer items-center justify-center text-foreground pointer-events-auto absolute top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full border backdrop-blur-sm shadow-sm transition-[background-color,border-color,box-shadow,transform] duration-150 bg-background/80 border-border/80 hover:bg-background hover:border-foreground/20 hover:shadow-md active:scale-[0.97] active:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-background/70 dark:border-border dark:hover:bg-background dark:hover:border-foreground/30 dark:active:bg-muted/80 motion-reduce:transition-none motion-reduce:active:scale-100'

  return (
    <div className="space-y-2 sm:space-y-3">
      <div className="min-w-0 px-1">
        <h3 className="text-foreground truncate text-lg font-semibold sm:text-lg">{title}</h3>
      </div>

      <div ref={carouselRootRef} className="relative">
        <div
          ref={emblaRef}
          className="-mx-4 cursor-grab touch-pan-y overflow-hidden px-4 active:cursor-grabbing sm:mx-0 sm:px-0"
        >
          <div className="flex gap-3 pe-4 sm:pe-0">
            {destinations.map((destination, index) => {
              const imageUrl = destination.image?.url || destination.imageUrl
              const imageAlt =
                destination.image?.alt ||
                destination.destinationLocalized ||
                destination.destination
              const attribution = destination.image?.attribution

              return (
                <div
                  key={destination.placeId || destination.id || destination.destination}
                  className={cn(
                    'relative min-w-0 shrink-0 overflow-hidden rounded-[24px] select-none',
                    cardSizeClass,
                    onDestinationClick && 'cursor-pointer'
                  )}
                  onClick={() => onDestinationClick?.(destination)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onDestinationClick?.(destination)
                    }
                  }}
                  role={onDestinationClick ? 'button' : undefined}
                  tabIndex={onDestinationClick ? 0 : undefined}
                  draggable={false}
                >
                  {imageUrl && isCarouselInView && loadedSlideIndexes.has(index) ? (
                    <Image
                      src={imageUrl}
                      alt={imageAlt}
                      fill
                      sizes={imageSizes}
                      quality={carouselImageQuality}
                      className="pointer-events-none object-cover select-none"
                      priority={isCarouselInView && index < eagerImageCount}
                      draggable={false}
                      {...(index < eagerImageCount
                        ? { fetchPriority: 'high' as const }
                        : { loading: 'lazy' as const })}
                    />
                  ) : (
                    <div className="bg-muted h-full w-full" />
                  )}

                  <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/20 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-md font-semibold text-white drop-shadow-lg select-none sm:text-base">
                      {destination.destinationLocalized}
                    </p>
                  </div>

                  {attribution ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          className="absolute right-2 bottom-2 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/45 text-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-black/65 hover:text-white focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none"
                          aria-label={attribution}
                          onClick={event => event.stopPropagation()}
                        >
                          <Info className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent
                        side="top"
                        align="end"
                        sideOffset={6}
                        className="max-w-56 border-0 bg-black/85 px-3 py-2 text-[11px] leading-4 text-white shadow-lg"
                      >
                        {attribution}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>

        {showLeftShadow || showRightShadow ? (
          <>
            <div
              aria-hidden
              className={cn(
                'from-background/35 pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r to-transparent md:block',
                showLeftShadow ? 'opacity-100' : 'opacity-0'
              )}
            />
            <div
              aria-hidden
              className={cn(
                'from-background/35 pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-gradient-to-l to-transparent md:block',
                showRightShadow ? 'opacity-100' : 'opacity-0'
              )}
            />
          </>
        ) : null}

        <div className="pointer-events-none absolute inset-0 hidden md:block">
          {showLeftShadow ? (
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Previous"
              className={cn(navButtonClassName, 'left-3')}
            >
              {isRtl ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
          ) : null}
          {showRightShadow ? (
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Next"
              className={cn(navButtonClassName, 'right-3')}
            >
              {isRtl ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
