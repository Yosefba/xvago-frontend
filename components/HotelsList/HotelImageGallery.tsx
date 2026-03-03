'use client'

import React, { useState, useCallback, useEffect, useMemo } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import { HotelDto } from '@/types/searchResultDto'
import { cn } from '@/lib/utils'

interface HotelImageGalleryProps {
  hotel: HotelDto
  isFavorite: boolean
  onToggleFavorite: () => void
  onHotelClick: (hotelId: number) => void
}

const HotelImageGallery = React.memo(
  ({ hotel, isFavorite, onToggleFavorite, onHotelClick }: HotelImageGalleryProps) => {
    const [emblaRef, emblaApi] = useEmblaCarousel({
      loop: true,
      skipSnaps: false,
    })
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)

    const imageCount = hotel.images?.length || 0
    const images = useMemo(() => hotel.images || [], [hotel.images])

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
                  onClick={() => onHotelClick(hotel.hid)}
                  aria-label={`Open ${hotel.name} hotel page`}
                  className="block h-full w-full cursor-pointer"
                >
                  <Image
                    src={image.replace('{size}', 'x500')}
                    alt={`${hotel.name} - Image ${index + 1}`}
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

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFavorite}
          className="on-image-icon-button absolute top-3 left-3 z-[2] h-9 w-9 rounded-full transition-colors duration-150"
        >
          <Heart
            fill={isFavorite ? 'currentColor' : 'none'}
            className={`size-5.5 ${isFavorite ? 'text-red-400' : 'text-white/95'}`}
            strokeWidth={1.5}
          />
        </Button>

        {imageCount > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={scrollPrev}
              aria-label="Previous image"
              className={`on-image-icon-button absolute top-1/2 left-2 z-[2] h-8 w-8 -translate-y-1/2 rounded-full transition-colors duration-150 ${
                isHovered ? 'opacity-100' : 'opacity-100 md:opacity-0'
              }`}
            >
              <ChevronLeft size={20} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={scrollNext}
              aria-label="Next image"
              className={`on-image-icon-button absolute top-1/2 right-2 z-[2] h-8 w-8 -translate-y-1/2 rounded-full transition-colors duration-150 ${
                isHovered ? 'opacity-100' : 'opacity-100 md:opacity-0'
              }`}
            >
              <ChevronRight size={20} />
            </Button>

            <div className="absolute bottom-3 left-1/2 z-[2] flex -translate-x-1/2 gap-1">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={scrollTo(index)}
                  className={cn(
                    'h-1.5 rounded-full bg-white/50 shadow transition-all duration-300',
                    selectedIndex === index ? 'w-4 bg-white/90' : 'w-1.5'
                  )}
                  aria-label={`Go to image ${index + 1}`}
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
