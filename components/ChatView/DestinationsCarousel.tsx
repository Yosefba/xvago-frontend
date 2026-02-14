'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import useEmblaCarousel from 'embla-carousel-react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLocale } from 'next-intl'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { WELCOME_CONFIG, getCarouselItemDelay } from '@/lib/animations/welcome'
import type { Destination } from '@/hooks/usePopularDestinations'
import { EmblaOptionsType } from 'embla-carousel'
import { getDirection } from '@/i18n/shared'

interface DestinationsCarouselProps {
  destinations: Destination[]
  title: string
}

export function DestinationsCarousel({ destinations, title }: DestinationsCarouselProps) {
  const locale = useLocale()
  const direction = getDirection(locale)
  const isRtl = direction === 'rtl'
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
  const [isHovered, setIsHovered] = useState(false)

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())
  }, [emblaApi])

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

  if (destinations.length === 0) {
    return null
  }

  return (
    <motion.div
      className="space-y-3"
      initial={WELCOME_CONFIG.SECTION_TITLE.initial}
      animate={WELCOME_CONFIG.SECTION_TITLE.animate}
      transition={WELCOME_CONFIG.SECTION_TITLE.transition}
    >
      <h3 className="text-muted-foreground px-1 text-sm font-medium">{title}</h3>

      <div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div ref={emblaRef} className="-mx-4 touch-pan-y overflow-hidden px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-3 pe-4 sm:pe-0">
            {destinations.map((destination, index) => (
              <motion.div
                key={destination.destination}
                className="relative h-[140px] w-[200px] shrink-0 overflow-hidden rounded-2xl sm:h-[160px] sm:w-[240px]"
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
                    sizes="(max-width: 640px) 200px, 240px"
                    className="object-cover"
                  />
                ) : (
                  <div className="bg-muted h-full w-full" />
                )}

                {/* Gradient overlay for text readability */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent" />

                {/* Destination name - Apple style bold white text */}
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-lg font-bold text-white drop-shadow-lg sm:text-xl">
                    {destination.destinationLocalized}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Navigation buttons - hidden on mobile, visible on hover on desktop */}
        {canScrollPrev && (
          <Button
            variant="ghost"
            size="icon"
            onClick={scrollPrev}
            className={cn(
              'bg-background/90 hover:bg-background absolute top-1/2 start-2 z-10 h-8 w-8 -translate-y-1/2 rounded-full shadow-md backdrop-blur-sm transition-opacity duration-200',
              'hidden md:flex',
              isHovered ? 'opacity-100' : 'opacity-0'
            )}
            aria-label="Previous"
          >
            {isRtl ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </Button>
        )}

        {canScrollNext && (
          <Button
            variant="ghost"
            size="icon"
            onClick={scrollNext}
            className={cn(
              'bg-background/90 hover:bg-background absolute top-1/2 end-2 z-10 h-8 w-8 -translate-y-1/2 rounded-full shadow-md backdrop-blur-sm transition-opacity duration-200',
              'hidden md:flex',
              isHovered ? 'opacity-100' : 'opacity-0'
            )}
            aria-label="Next"
          >
            {isRtl ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </Button>
        )}
      </div>
    </motion.div>
  )
}
