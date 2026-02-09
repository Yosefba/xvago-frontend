'use client'

import * as React from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'

import { cn } from '@/lib/utils'

export interface RoomGalleryProps {
  images: string[]
  roomName: string
  className?: string
}

function toSizedUrl(src: string, size: string) {
  return src.includes('{size}') ? src.replace('{size}', size) : src
}

export function RoomGallery({ images, roomName, className }: RoomGalleryProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    dragFree: false,
    containScroll: 'trimSnaps',
  })
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  const onSelect = React.useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())
  }, [emblaApi])

  React.useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onSelect)
    return () => {
      emblaApi.off('select', onSelect)
      emblaApi.off('reInit', onSelect)
    }
  }, [emblaApi, onSelect])

  const scrollPrev = React.useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = React.useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  if (images.length === 0) return null

  return (
    <div className={cn('bg-muted relative overflow-hidden rounded-2xl', className)}>
      <div className="embla overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {images.map((src, idx) => (
            <div key={`${idx}-${src}`} className="relative min-w-0 flex-[0_0_100%]">
              <div className="relative aspect-16/10 w-full">
                <Image
                  // Match the working sizing used elsewhere in the app.
                  src={toSizedUrl(src, '1024x768')}
                  alt={roomName}
                  fill
                  sizes="(max-width: 768px) 100vw, 720px"
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="sr-only">
                {roomName} {idx + 1} / {images.length}
              </div>
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 ? (
        <>
          <button
            type="button"
            onClick={scrollPrev}
            disabled={!canScrollPrev}
            aria-label="Previous image"
            className={cn(
              'bg-background/80 text-foreground border-border hover:bg-background focus-visible:ring-ring absolute top-1/2 left-3 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm',
              'focus-visible:ring-2 focus-visible:outline-none md:flex',
              !canScrollPrev && 'opacity-50'
            )}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={scrollNext}
            disabled={!canScrollNext}
            aria-label="Next image"
            className={cn(
              'bg-background/80 text-foreground border-border hover:bg-background focus-visible:ring-ring absolute top-1/2 right-3 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm',
              'focus-visible:ring-2 focus-visible:outline-none md:flex',
              !canScrollNext && 'opacity-50'
            )}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {images.length > 1 ? (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {images.map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'h-1.5 rounded-full bg-white/50 shadow transition-all duration-300',
                selectedIndex === idx ? 'w-4 bg-white/90' : 'w-1.5'
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
