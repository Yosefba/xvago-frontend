'use client'

import React, { useState, useCallback, useEffect, useMemo } from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import { HotelDto, type HotelIdentifier } from '@/types/searchResultDto'
import { cn } from '@/lib/utils'
import { getDirection } from '@/i18n/shared'

interface HotelImageGalleryProps {
  hotel: HotelDto
  isFavorite: boolean
  onToggleFavorite: () => void
  onHotelClick: (hotelId: HotelIdentifier) => void
  showFavorite?: boolean
}

const HotelImageGallery = React.memo(
  ({
    hotel,
    isFavorite,
    onToggleFavorite,
    onHotelClick,
    showFavorite = true,
  }: HotelImageGalleryProps) => {
    const locale = useLocale()
    const t = useTranslations('hotel.rooms.card')
    const isRTL = getDirection(locale) === 'rtl'
    const [emblaRef, emblaApi] = useEmblaCarousel({
      loop: true,
      skipSnaps: false,
      direction: isRTL ? 'rtl' : 'ltr',
    })
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)

    const imageCount = hotel.images?.length || 0
    const images = useMemo(() => hotel.images || [], [hotel.images])
    const hotelDisplayName = hotel.name?.trim() || String(hotel.hotelId)
    const PrevIcon = isRTL ? ChevronRight : ChevronLeft
    const NextIcon = isRTL ? ChevronLeft : ChevronRight

    const onSelect = useCallback(() => {
      if (!emblaApi) return
      setSelectedIndex(emblaApi.selectedScrollSnap())
    }, [emblaApi])

    useEffect(() => {
      if (!emblaApi) return

      // Defer initial onSelect call to avoid synchronous setState in effect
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

    const scrollPrev = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation()
        emblaApi?.scrollPrev()
      },
      [emblaApi]
    )

    const scrollNext = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation()
        emblaApi?.scrollNext()
      },
      [emblaApi]
    )

    const scrollTo = useCallback(
      (index: number) => (e: React.MouseEvent) => {
        e.stopPropagation()
        emblaApi?.scrollTo(index)
      },
      [emblaApi]
    )

    const toggleFavorite = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation()
        onToggleFavorite?.()
      },
      [onToggleFavorite]
    )

    const handleMouseEnter = useCallback(() => setIsHovered(true), [])
    const handleMouseLeave = useCallback(() => setIsHovered(false), [])

    if (!images.length) {
      return null
    }

    return (
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className="relative h-[250px] w-full overflow-hidden rounded-[20px] md:h-auto md:w-80"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div ref={emblaRef} className="h-full overflow-hidden">
          <div className="flex h-full">
            {images.map((image, index) => (
              <div key={index} className="relative min-w-0 flex-[0_0_100%] overflow-hidden">
                <button
                  type="button"
                  onClick={() => onHotelClick(hotel.hotelId)}
                  aria-label={t('openHotelAria', { hotel: hotelDisplayName })}
                  className="block h-full w-full cursor-pointer"
                >
                  <Image
                    src={image.replace('{size}', 'x500')}
                    alt={hotelDisplayName}
                    loading="lazy"
                    fill
                    sizes="(max-width: 768px) 100vw, 320px"
                    unoptimized
                    className="object-cover"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {showFavorite && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFavorite}
            aria-label={isFavorite ? t('removeFromFavorites') : t('addToFavorites')}
            aria-pressed={isFavorite}
            className="on-image-icon-button absolute top-3 start-3 z-[2] h-9 w-9 rounded-full transition-colors duration-150"
          >
            <Heart
              fill={isFavorite ? 'currentColor' : 'none'}
              className={`size-5.5 ${isFavorite ? 'text-red-400' : 'text-white/95'}`}
              strokeWidth={1.5}
            />
          </Button>
        )}

        {imageCount > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={scrollPrev}
              aria-label={t('previousImage')}
              className={`on-image-icon-button absolute top-1/2 start-2 z-[2] h-8 w-8 -translate-y-1/2 rounded-full transition-colors duration-150 ${
                isHovered ? 'opacity-100' : 'opacity-100 md:opacity-0'
              }`}
            >
              <PrevIcon size={20} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={scrollNext}
              aria-label={t('nextImage')}
              className={`on-image-icon-button absolute top-1/2 end-2 z-[2] h-8 w-8 -translate-y-1/2 rounded-full transition-colors duration-150 ${
                isHovered ? 'opacity-100' : 'opacity-100 md:opacity-0'
              }`}
            >
              <NextIcon size={20} />
            </Button>

            <div className="absolute inset-x-0 bottom-3 z-[2] flex justify-center gap-1">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={scrollTo(index)}
                  className={cn(
                    'h-1.5 rounded-full bg-white/50 shadow transition-all duration-300',
                    selectedIndex === index ? 'w-4 bg-white/90' : 'w-1.5'
                  )}
                  aria-label={t('goToImage', { index: index + 1, total: imageCount })}
                />
              ))}
            </div>
          </>
        )}
      </div>
    )
  }
)

HotelImageGallery.displayName = 'HotelImageGallery'

export default HotelImageGallery
