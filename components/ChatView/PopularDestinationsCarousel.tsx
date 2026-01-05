'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import useEmblaCarousel from 'embla-carousel-react'
import type { EmblaOptionsType } from 'embla-carousel'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { WELCOME_CONFIG, getCarouselItemDelay } from '@/lib/animations/welcome'
import type { Destination } from '@/hooks/usePopularDestinations'

type Group = 'domestic' | 'international'

interface Item extends Destination {
  group: Group
  key: string
}

interface PopularDestinationsCarouselProps {
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
  domesticTitle: string
  internationalTitle: string
}

const CAROUSEL_OPTIONS: EmblaOptionsType = {
  loop: false,
  align: 'start',
  skipSnaps: false,
  dragFree: true,
}

export function PopularDestinationsCarousel({
  domesticDestinations,
  internationalDestinations,
  domesticTitle,
  internationalTitle,
}: PopularDestinationsCarouselProps) {
  const items = useMemo<Item[]>(() => {
    const domestic = domesticDestinations.map(d => ({
      ...d,
      group: 'domestic' as const,
      key: `domestic:${d.destination}`,
    }))
    const international = internationalDestinations.map(d => ({
      ...d,
      group: 'international' as const,
      key: `international:${d.destination}`,
    }))
    return [...domestic, ...international]
  }, [domesticDestinations, internationalDestinations])

  const domesticCount = domesticDestinations.length

  const [emblaRef, emblaApi] = useEmblaCarousel(CAROUSEL_OPTIONS)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [activeGroup, setActiveGroup] = useState<Group>(() => {
    return domesticCount > 0 ? 'domestic' : 'international'
  })

  const onSelect = useCallback(() => {
    if (!emblaApi) return

    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())

    const snapIndex = emblaApi.selectedScrollSnap()
    const nextGroup: Group =
      domesticCount > 0 && snapIndex < domesticCount ? 'domestic' : 'international'
    setActiveGroup(nextGroup)
  }, [emblaApi, domesticCount])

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
        <div className="hidden items-center gap-1 md:flex">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={scrollPrev}
            disabled={!canScrollPrev}
            aria-label="Previous"
            className={cn(
              'bg-background/90 hover:bg-background h-8 w-8 rounded-full shadow-md backdrop-blur-sm',
              !canScrollPrev && 'opacity-40'
            )}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={scrollNext}
            disabled={!canScrollNext}
            aria-label="Next"
            className={cn(
              'bg-background/90 hover:bg-background h-8 w-8 rounded-full shadow-md backdrop-blur-sm',
              !canScrollNext && 'opacity-40'
            )}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div ref={emblaRef} className="-mx-4 touch-pan-y overflow-hidden px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-3 pr-4 sm:pr-0">
            {items.map((destination, index) => (
              <motion.div
                key={destination.key}
                className="relative aspect-[4/5] w-[50vw] min-w-[180px] max-w-[240px] shrink-0 overflow-hidden rounded-2xl sm:w-[32vw] sm:max-w-[320px] lg:w-[22vw]"
                initial={WELCOME_CONFIG.CAROUSEL_ITEM.initial}
                animate={WELCOME_CONFIG.CAROUSEL_ITEM.animate}
                transition={{
                  ...WELCOME_CONFIG.CAROUSEL_ITEM.transition,
                  delay: getCarouselItemDelay(index),
                }}
              >
                {destination.imageUrl ? (
                  <Image
                    src={destination.imageUrl}
                    alt={destination.destinationLocalized}
                    fill
                    sizes="(max-width: 640px) 172px, 240px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="bg-muted h-full w-full" />
                )}

                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <p className="text-base font-bold text-white drop-shadow-lg sm:text-xl">
                    {destination.destinationLocalized}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Hover affordance on desktop (kept subtle) */}
        {isHovered && (canScrollPrev || canScrollNext) ? (
          <div className="from-background/35 pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-gradient-to-l to-transparent md:block" />
        ) : null}
      </div>
    </motion.div>
  )
}
