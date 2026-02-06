import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import Image from 'next/image'
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import useEmblaCarousel from 'embla-carousel-react'
import { cn } from '@/lib/utils'

interface RoomImageProps {
  images: string[]
  roomName: string
  className?: string
}

// Dynamic import for GLightbox (kept for full-screen viewing)
import 'glightbox/dist/css/glightbox.min.css'
const loadGLightbox = async () => {
  const GLightboxModule = await import('glightbox')
  // CSS is imported via global styles in layout or loaded by glightbox automatically
  return GLightboxModule.default
}

// Lazy load image component
const LazyImage: React.FC<{
  src: string
  alt: string
  onError: (e: React.SyntheticEvent<HTMLImageElement>) => void
  isHovered: boolean
}> = ({ src, alt, onError, isHovered }) => {
  const [isInView, setIsInView] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '50px' }
    )

    if (imgRef.current) {
      observer.observe(imgRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <Image
      ref={imgRef}
      src={
        isInView ? src : 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='
      }
      alt={alt}
      loading="lazy"
      width={1200}
      height={900}
      unoptimized
      className={cn(
        'h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)]',
        isHovered ? 'scale-[1.06] brightness-95' : 'scale-100'
      )}
      onError={onError}
    />
  )
}

export const RoomImage: React.FC<RoomImageProps> = React.memo(
  ({ images, roomName, className }) => {
    const [isHovered, setIsHovered] = useState(false)
    const [emblaRef, emblaApi] = useEmblaCarousel({
      loop: true,
      dragFree: false,
      containScroll: 'trimSnaps',
    })
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [canScrollPrev, setCanScrollPrev] = useState(false)
    const [canScrollNext, setCanScrollNext] = useState(false)
    const lightboxRef = useRef<{ destroy: () => void; openAt?: (index: number) => void } | null>(
      null
    )
    const galleryRef = useRef<HTMLDivElement>(null)

    // Memoize event handlers
    const handleMouseEnter = useCallback(() => setIsHovered(true), [])
    const handleMouseLeave = useCallback(() => setIsHovered(false), [])
    const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
      e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>'
    }, [])
    const handleSlideClick = useCallback(
      (event: React.MouseEvent<HTMLAnchorElement>, index: number) => {
        // Always prevent browser navigation; delegate to lightbox when ready
        event.preventDefault()
        lightboxRef.current?.openAt?.(index)
      },
      []
    )

    // Memoize high-res image URLs
    const highResImages = useMemo(
      () => images.map(img => img.replace('{size}', '1920x1080')),
      [images]
    )

    // Carousel navigation callbacks
    const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
    const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

    const onSelect = useCallback(() => {
      if (!emblaApi) return
      setSelectedIndex(emblaApi.selectedScrollSnap())
      setCanScrollPrev(emblaApi.canScrollPrev())
      setCanScrollNext(emblaApi.canScrollNext())
    }, [emblaApi])

    // Update carousel state on change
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

    // Initialize GLightbox for full-screen viewing
    useEffect(() => {
      let isMounted = true

      const initLightbox = async () => {
        try {
          const GLightbox = await loadGLightbox()
          if (!isMounted) return

          // Build slides explicitly to avoid missing elements (especially single-image galleries)
          const elements = highResImages.map((href, index) => ({
            href,
            type: 'image',
            alt: `${roomName} - Image ${index + 1}`,
            title: `${roomName} - Image ${index + 1}`,
            description: `Image ${index + 1} of ${highResImages.length}`,
          }))

          lightboxRef.current = (
            GLightbox as unknown as (options: {
              elements: Array<{
                href: string
                type: string
                alt: string
                title: string
                description: string
              }>
              touchNavigation: boolean
              loop: boolean
              autoplayVideos: boolean
              zoomable: boolean
              draggable: boolean
              dragToleranceX: number
              dragToleranceY: number
              preload: boolean
              closeButton: boolean
              closeOnOutsideClick: boolean
              svg: Record<string, string>
            }) => { destroy: () => void; openAt?: (index: number) => void }
          )({
            elements,
            touchNavigation: true,
            loop: true,
            autoplayVideos: false,
            zoomable: true,
            draggable: true,
            dragToleranceX: 40,
            dragToleranceY: 65,
            preload: true,
            closeButton: true,
            closeOnOutsideClick: true,
            svg: {
              close:
                '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
              next: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>',
              prev: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>',
            },
          })
        } catch {
          // GLightbox failed to load - lightbox will not be available
        }
      }

      initLightbox()

      return () => {
        isMounted = false
        if (lightboxRef.current) {
          lightboxRef.current.destroy()
          lightboxRef.current = null
        }
      }
    }, [highResImages, roomName])

    if (!images || images.length === 0) {
      return null
    }

    return (
      <>
        <style>
          {`
          .embla {
            overflow: hidden;
            width: 100%;
            height: 100%;
          }
          .embla__container {
            display: flex;
            height: 100%;
          }
          .embla__slide {
            flex: 0 0 100%;
            min-width: 0;
            position: relative;
          }
          .gslide-image img {
            max-height: 90vh;
            object-fit: contain;
          }
          .glightbox-clean .gslide-description {
            background: rgba(0, 0, 0, 0.75);
            backdrop-filter: blur(10px);
            padding: 12px 20px;
            border-radius: 8px;
          }
        `}
        </style>

        <div
          ref={galleryRef}
          className={cn(
            'bg-muted relative h-[240px] w-full overflow-hidden md:h-[300px] md:rounded-lg',
            className
          )}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {/* Embla Carousel */}
          <div className="embla" ref={emblaRef}>
            <div className="embla__container">
              {images.map((image, index) => (
                <div className="embla__slide" key={index}>
                  <a
                    href={highResImages[index]}
                    data-gallery={`room-${roomName.replace(/\s+/g, '-')}`}
                    data-title={`${roomName} - Image ${index + 1}`}
                    data-description={`Image ${index + 1} of ${images.length}`}
                    aria-label={`View ${roomName} image ${index + 1} of ${images.length}`}
                    className="glightbox-room block h-full w-full cursor-pointer"
                    onClick={event => handleSlideClick(event, index)}
                  >
                    <LazyImage
                      src={image.replace('{size}', 'x500')}
                      alt={`${roomName} - ${index + 1}`}
                      onError={handleImageError}
                      isHovered={isHovered}
                    />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons - Desktop Only */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={e => {
                  e.preventDefault()
                  scrollPrev()
                }}
                aria-label="Previous image"
                className={cn(
                  'border-border bg-background/80 text-foreground hover:bg-background focus-visible:ring-ring absolute top-1/2 left-2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm transition-all duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:outline-none md:flex',
                  canScrollPrev ? (isHovered ? 'opacity-100' : 'opacity-0') : 'opacity-0'
                )}
                disabled={!canScrollPrev}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={e => {
                  e.preventDefault()
                  scrollNext()
                }}
                aria-label="Next image"
                className={cn(
                  'border-border bg-background/80 text-foreground hover:bg-background focus-visible:ring-ring absolute top-1/2 right-2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm transition-all duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:outline-none md:flex',
                  canScrollNext ? (isHovered ? 'opacity-100' : 'opacity-0') : 'opacity-0'
                )}
                disabled={!canScrollNext}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}

          {/* Progress Dots */}
          {images.length > 1 && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
              {images.map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    'h-1.5 rounded-full bg-white/50 shadow transition-all duration-300',
                    selectedIndex === index ? 'w-5 bg-white/90' : 'w-1.5'
                  )}
                />
              ))}
            </div>
          )}

          {/* Overlay gradient for better badge visibility */}
          <div
            className={cn(
              'pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/20 to-transparent transition-opacity duration-300',
              isHovered ? 'opacity-60' : 'opacity-30'
            )}
          />

          {/* Photo Count Badge & Current Index - Desktop Only */}
          {images.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 0.61, 0.36, 1] }}
              className="bg-background/80 text-foreground absolute right-3 bottom-3 hidden items-center gap-1 rounded-md px-3 py-1 text-sm font-medium shadow-sm backdrop-blur-md md:flex"
            >
              <Camera className="text-muted-foreground h-4 w-4" aria-hidden="true" />
              <span className="font-medium tracking-tight">{`${selectedIndex + 1}/${images.length}`}</span>
            </motion.div>
          )}
        </div>
      </>
    )
  },
  // Custom comparison: only re-render if images or roomName actually changed
  (prevProps, nextProps) => {
    return (
      prevProps.roomName === nextProps.roomName &&
      prevProps.images.length === nextProps.images.length &&
      prevProps.images[0] === nextProps.images[0]
    )
  }
)

RoomImage.displayName = 'RoomImage'
