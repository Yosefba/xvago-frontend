'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import useEmblaCarousel from 'embla-carousel-react'
import type { EmblaOptionsType } from 'embla-carousel'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { useLocale } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { WELCOME_CONFIG, getCarouselItemDelay } from '@/lib/animations/welcome'
import { getDirection } from '@/i18n/shared'
import type { Destination } from '@/hooks/usePopularDestinations'
import { useIsMobile } from '@/hooks/use-mobile'

type Group = 'domestic' | 'international'
export type CarouselDensity = 'regular' | 'compact'

interface Item extends Destination {
  group: Group
  key: string
}

interface PopularDestinationsCarouselProps {
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
  domesticTitle: string
  internationalTitle: string
  density?: CarouselDensity
  /** Optional click handler for when a destination card is clicked */
  onDestinationClick?: (destination: Destination) => void
}

export function PopularDestinationsCarousel({
  domesticDestinations,
  internationalDestinations,
  domesticTitle,
  internationalTitle,
  density = 'regular',
  onDestinationClick,
}: PopularDestinationsCarouselProps) {
  const locale = useLocale()
  const direction = getDirection(locale)
  const isRtl = direction === 'rtl'
  const isMobile = useIsMobile()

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

  const items = useMemo<Item[]>(() => {
    const domestic = domesticDestinations.map(d => ({
      ...d,
      group: 'domestic' as const,
      key: `domestic:${d.placeId || d.id || d.destination}`,
    }))
    const international = internationalDestinations.map(d => ({
      ...d,
      group: 'international' as const,
      key: `international:${d.placeId || d.id || d.destination}`,
    }))
    return [...domestic, ...international]
  }, [domesticDestinations, internationalDestinations])

  const domesticCount = domesticDestinations.length

  const [emblaRef, emblaApi] = useEmblaCarousel(carouselOptions)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [loadedSlideIndexes, setLoadedSlideIndexes] = useState<Set<number>>(new Set([0, 1]))
  const [activeGroup, setActiveGroup] = useState<Group>(() => {
    return domesticCount > 0 ? 'domestic' : 'international'
  })

  const eagerImageCount = isMobile ? 2 : 4
  const carouselImageQuality = 60

  const onSelect = useCallback(() => {
    if (!emblaApi) return

    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())

    const snapIndex = emblaApi.selectedScrollSnap()
    const nextGroup: Group =
      domesticCount > 0 && snapIndex < domesticCount ? 'domestic' : 'international'
    setActiveGroup(nextGroup)

    const visibleSlideIndexes = emblaApi.slidesInView()
    const nearbySlideIndexes = [snapIndex - 1, snapIndex, snapIndex + 1].filter(
      index => index >= 0 && index < items.length
    )

    setLoadedSlideIndexes(prev => {
      const next = new Set(prev)
      for (let i = 0; i < Math.min(eagerImageCount, items.length); i += 1) {
        next.add(i)
      }
      visibleSlideIndexes.forEach(index => next.add(index))
      nearbySlideIndexes.forEach(index => next.add(index))
      return next
    })
  }, [eagerImageCount, emblaApi, domesticCount, items.length])

  useEffect(() => {
    if (!emblaApi) return

    requestAnimationFrame(() => {
      onSelect()
    })

    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onSelect)

    return () => {
      emblaApi.off('select', onSelect)
      emblaApi.off('reInit', onSelect)
    }
  }, [emblaApi, onSelect])

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext()
  }, [emblaApi])

  if (items.length === 0) return null

  const title = activeGroup === 'domestic' ? domesticTitle : internationalTitle
  const showLeftShadow = isRtl ? canScrollNext : canScrollPrev
  const showRightShadow = isRtl ? canScrollPrev : canScrollNext
  const cardSizeClass =
    density === 'compact'
      ? 'aspect-[3/4] basis-[50%] sm:basis-[38%] md:basis-[28%] lg:basis-[22%] xl:basis-[18%]'
      : 'aspect-[4/5] basis-[58%] sm:basis-[44%] md:basis-[34%] lg:basis-[27%] xl:basis-[22%]'

  return (
    <motion.div
      className="space-y-2 sm:space-y-3"
      initial={WELCOME_CONFIG.SECTION_TITLE.initial}
      animate={WELCOME_CONFIG.SECTION_TITLE.animate}
      transition={WELCOME_CONFIG.SECTION_TITLE.transition}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 px-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h3
              key={activeGroup}
              className="text-muted-foreground truncate text-sm font-medium"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {title}
            </motion.h3>
          </AnimatePresence>
        </div>

        {/* Desktop-only nav buttons */}
        <div className="bg-muted/60 hidden items-center gap-1 rounded-full p-1 md:flex">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={scrollPrev}
            disabled={!canScrollPrev}
            aria-label="Previous"
            className="text-muted-foreground hover:text-foreground hover:bg-background/80 h-8 w-8 rounded-full transition-colors duration-150 disabled:opacity-35"
          >
            {isRtl ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={scrollNext}
            disabled={!canScrollNext}
            aria-label="Next"
            className="text-muted-foreground hover:text-foreground hover:bg-background/80 h-8 w-8 rounded-full transition-colors duration-150 disabled:opacity-35"
          >
            {isRtl ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div ref={emblaRef} className="-mx-4 touch-pan-y overflow-hidden px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-3 pe-4 sm:pe-0">
            {items.map((destination, index) => {
              const imageUrl = destination.image?.url || destination.imageUrl
              const imageAlt =
                destination.image?.alt ||
                destination.destinationLocalized ||
                destination.destination
              const attribution = destination.image?.attribution

              return (
                <motion.div
                  key={destination.key}
                  className={cn(
                    'relative min-w-0 shrink-0 overflow-hidden rounded-2xl',
                    cardSizeClass,
                    onDestinationClick && 'cursor-pointer'
                  )}
                  initial={WELCOME_CONFIG.CAROUSEL_ITEM.initial}
                  animate={WELCOME_CONFIG.CAROUSEL_ITEM.animate}
                  transition={{
                    ...WELCOME_CONFIG.CAROUSEL_ITEM.transition,
                    delay: getCarouselItemDelay(index),
                  }}
                  onClick={() => onDestinationClick?.(destination)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onDestinationClick?.(destination)
                    }
                  }}
                  role={onDestinationClick ? 'button' : undefined}
                  tabIndex={onDestinationClick ? 0 : undefined}
                >
                  {imageUrl && loadedSlideIndexes.has(index) ? (
                    <Image
                      src={imageUrl}
                      alt={imageAlt}
                      fill
                      sizes="(max-width: 640px) 58vw, (max-width: 768px) 44vw, (max-width: 1024px) 34vw, (max-width: 1280px) 27vw, 22vw"
                      quality={carouselImageQuality}
                      className="object-cover"
                      priority={index < eagerImageCount}
                      {...(index < eagerImageCount
                        ? { fetchPriority: 'high' as const }
                        : { loading: 'lazy' as const })}
                    />
                  ) : (
                    <div className="bg-muted h-full w-full" />
                  )}

                  <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/20 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                    <p className="text-base font-bold text-white drop-shadow-lg sm:text-xl">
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
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Hover affordance on desktop (kept subtle) */}
        {isHovered && (showLeftShadow || showRightShadow) ? (
          <>
            <div
              aria-hidden
              className={cn(
                'from-background/35 pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r to-transparent transition-opacity duration-150 md:block',
                showLeftShadow ? 'opacity-100' : 'opacity-0'
              )}
            />
            <div
              aria-hidden
              className={cn(
                'from-background/35 pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-gradient-to-l to-transparent transition-opacity duration-150 md:block',
                showRightShadow ? 'opacity-100' : 'opacity-0'
              )}
            />
          </>
        ) : null}
      </div>
    </motion.div>
  )
}
