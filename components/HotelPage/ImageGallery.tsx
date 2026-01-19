'use client'

import { useEffect, useRef, memo, useMemo, useState, useCallback } from 'react'
import Image from 'next/image'
import { Camera, Heart } from 'lucide-react'
import { useFavorites } from '@/contexts/FavoritesContext'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import 'glightbox/dist/css/glightbox.min.css'

// Dynamic import for GLightbox
const loadGLightbox = async () => {
  const GLightboxModule = await import('glightbox')
  return GLightboxModule.default
}

// Helper function
const getImageUrl = (url: string, size: string): string => {
  return url.replace('{size}', size)
}

// Image with loading state using Intersection Observer
interface ImageWithLoadingProps {
  src: string
  alt: string
  loading?: 'eager' | 'lazy'
  onLoad?: () => void
}

const ImageWithLoading = memo(({ src, alt, loading = 'lazy', onLoad }: ImageWithLoadingProps) => {
  const [loaded, setLoaded] = useState(false)
  const [showSkeleton, setShowSkeleton] = useState(true)
  const [inView, setInView] = useState(loading === 'eager')
  const imgRef = useRef<HTMLImageElement>(null)

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (loading === 'eager' || !imgRef.current) return

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setInView(true)
            observer.disconnect()
          }
        })
      },
      {
        rootMargin: '50px', // Start loading 50px before element enters viewport
        threshold: 0.01,
      }
    )

    observer.observe(imgRef.current)

    return () => {
      observer.disconnect()
    }
  }, [loading])

  const handleLoad = useCallback(() => {
    setLoaded(true)
    setTimeout(() => setShowSkeleton(false), 300)
    onLoad?.()
  }, [onLoad])

  // Handle already-cached images where onLoad may not fire
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      // Defer to avoid synchronous setState in effect
      requestAnimationFrame(() => {
        handleLoad()
      })
    }
  }, [handleLoad])

  return (
    <div className="relative h-full w-full">
      {showSkeleton && <Skeleton className="absolute inset-0 h-full w-full rounded-lg" />}
      <Image
        ref={imgRef}
        src={
          inView ? src : 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='
        }
        sizes="(max-width: 600px) 320px, (max-width: 960px) 640px, 1024px"
        alt={alt}
        loading={loading}
        width={1024}
        height={768}
        unoptimized
        className={cn(
          'h-full w-full object-cover transition-all duration-400 ease-in-out',
          loaded ? 'scale-100 opacity-100' : 'scale-[0.98] opacity-0'
        )}
        onLoad={handleLoad}
      />
    </div>
  )
})

ImageWithLoading.displayName = 'ImageWithLoading'

// Main Component
interface ImageGalleryProps {
  rawImages: string[]
  hotelName?: string
  hotelHid?: number
}

const ImageGallery = memo(({ rawImages, hotelName = 'Hotel', hotelHid }: ImageGalleryProps) => {
  const lightboxRef = useRef<{
    destroy: () => void
    on: (event: string, callback: () => void) => void
    elements?: unknown[]
    insertSlide: (slide: unknown) => void
    openAt?: (index: number) => void
  } | null>(null)
  const galleryContainerRef = useRef<HTMLDivElement>(null)
  const { isFavorite, toggleFavorite } = useFavorites()
  const [isMobile, setIsMobile] = useState(false)

  // Handle mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768) // md breakpoint
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const isFavorited = hotelHid ? isFavorite(hotelHid) : false

  const handleFavoriteClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (hotelHid) {
        await toggleFavorite(hotelHid)
      }
    },
    [hotelHid, toggleFavorite]
  )

  const images = useMemo(() => rawImages.map(img => getImageUrl(img, '640x400')), [rawImages])
  const highResImages = useMemo(
    () => rawImages.map(img => getImageUrl(img, '1920x1080')),
    [rawImages]
  )

  const [mainImage, ...gridImages] = images
  const displayedGridImagesDesktop = useMemo(() => gridImages.slice(0, 6), [gridImages])
  const displayedGridImagesMobile = useMemo(() => gridImages.slice(0, 2), [gridImages])
  const displayedGridImages = isMobile ? displayedGridImagesMobile : displayedGridImagesDesktop
  const remainingPhotosDesktop = images.length - 7
  const remainingPhotosMobile = images.length - 1
  const remainingPhotos = isMobile ? remainingPhotosMobile : remainingPhotosDesktop

  // Store images in ref to avoid unnecessary re-initialization
  const imagesDataRef = useRef({ highResImages, hotelName, totalImages: images.length })

  useEffect(() => {
    imagesDataRef.current = { highResImages, hotelName, totalImages: images.length }
  }, [highResImages, hotelName, images.length])

  useEffect(() => {
    let isMounted = true

    const initLightbox = async () => {
      if (!galleryContainerRef.current) return

      const galleryElements = galleryContainerRef.current.querySelectorAll('.glightbox-gallery')
      if (galleryElements.length === 0) return

      try {
        const GLightbox = await loadGLightbox()

        if (!isMounted) return

        const lightboxInstance = GLightbox({
          selector: '.glightbox-gallery',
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
        }) as {
          destroy: () => void
          on: (event: string, callback: () => void) => void
          elements?: unknown[]
          insertSlide: (slide: unknown) => void
          openAt?: (index: number) => void
        }

        lightboxRef.current = lightboxInstance

        // Add event listener for dynamic image injection
        if (lightboxRef.current) {
          lightboxRef.current.on('open', () => {
            const currentData = imagesDataRef.current
            const lightboxInstance = lightboxRef.current

            if (lightboxInstance) {
              const elements = lightboxInstance.elements || []
              const existingCount = elements.length
              const totalImages = currentData.highResImages.length

              // Inject any missing slides (important on mobile where only the first image is rendered)
              if (totalImages > existingCount) {
                currentData.highResImages.slice(existingCount).forEach((highResImage, index) => {
                  const imageIndex = index + existingCount
                  const slideData = {
                    href: highResImage,
                    type: 'image',
                    alt: `${currentData.hotelName} - Image ${imageIndex + 1}`,
                    title: `${currentData.hotelName} - Image ${imageIndex + 1}`,
                    description: `Image ${imageIndex + 1} of ${currentData.totalImages}`,
                  }
                  lightboxInstance.insertSlide(slideData)
                })
              }
            }
          })
        }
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
  }, [highResImages, isMobile]) // Re-init if image set or layout changes

  return (
    <>
      <style>
        {`
          @keyframes fadeIn {
            0% {
              opacity: 0;
              transform: translateY(10px);
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .gslide-image img {
            max-height: 90vh;
            object-fit: contain;
          }
          .glightbox-clean .gslide-description {
            background: hsl(var(--popover) / 0.9);
            backdrop-filter: blur(10px);
            padding: 12px 20px;
            border-radius: 8px;
          }
        `}
      </style>

      <div ref={galleryContainerRef} className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-1 md:flex-row">
          {/* Main Image */}
          <div className="md:w-[50%]">
            <div className="relative h-full w-full animate-[fadeIn_0.3s_ease_0ms_forwards] opacity-0">
              <div className="group relative h-[300px] w-full cursor-pointer overflow-hidden rounded-none transition-all duration-300 sm:h-[320px] md:h-[450px] md:rounded-lg">
                <a
                  href={highResImages[0]}
                  className="glightbox-gallery block h-full w-full"
                  data-gallery="hotel-gallery"
                  data-title={`${hotelName} - Main View`}
                  data-description={`Image 1 of ${images.length}`}
                  aria-label={`View ${hotelName} image 1 of ${images.length}`}
                >
                  <div className="h-full w-full transition-transform duration-400 ease-in-out group-hover:scale-105">
                    <ImageWithLoading
                      src={mainImage}
                      alt={`${hotelName} - Main view`}
                      loading="eager"
                    />
                  </div>
                </a>

                {/* Mobile photo counter */}
                {isMobile && images.length > 1 && (
                  <Badge
                    variant="secondary"
                    className="text-foreground bg-background/80 pointer-events-none absolute right-3 bottom-[26px] z-10 rounded-md px-1.5 shadow-md backdrop-blur-md"
                  >
                    <div className="mr-1">
                      <Camera className="text-muted-foreground h-4.5 w-4.5" strokeWidth={2} />
                    </div>
                    {`1/${images.length}`}
                  </Badge>
                )}

                {/* Favorite button */}
                {hotelHid && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={handleFavoriteClick}
                        variant="ghost"
                        size="icon"
                        aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                        aria-pressed={isFavorited}
                        className={cn(
                          'bg-background/80 absolute z-10 h-10 w-10 rounded-full shadow-md backdrop-blur-md transition-all duration-200',
                          'top-3 right-3 md:top-auto md:right-auto md:bottom-5 md:left-4',
                          'hover:bg-background/80'
                        )}
                      >
                        {isFavorited ? (
                          <Heart
                            className="fill-destructive text-destructive dark:fill-destructive dark:text-destructive size-5.5"
                            strokeWidth={2}
                          />
                        ) : (
                          <Heart
                            className="text-muted-foreground size-5.5"
                            fill="none"
                            strokeWidth={2}
                          />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
          </div>

          {/* Grid Images - Desktop Only */}
          {!isMobile && (
            <div className="md:h-[450px] md:w-[62%]">
              <div className="grid h-full grid-cols-2 gap-1 md:grid-cols-3 md:grid-rows-2">
                {displayedGridImages.map((image, index) => {
                  const imageIndex = index + 1
                  const isLastImage = index === 5
                  const showOverlay = isLastImage && remainingPhotos > 0
                  const delay = (index + 1) * 60

                  return (
                    <div
                      key={index}
                      className="relative h-full w-full animate-[fadeIn_0.3s_ease_forwards] opacity-0"
                      style={{ animationDelay: `${delay}ms` }}
                    >
                      <div className="group relative h-full w-full cursor-pointer overflow-hidden rounded-lg transition-all duration-300">
                        <a
                          href={highResImages[imageIndex]}
                          className="glightbox-gallery block h-full w-full"
                          data-gallery="hotel-gallery"
                          data-title={`${hotelName} - Image ${imageIndex + 1}`}
                          data-description={`Image ${imageIndex + 1} of ${images.length}`}
                          aria-label={
                            showOverlay
                              ? `View all ${images.length} photos`
                              : `View ${hotelName} image ${imageIndex + 1} of ${images.length}`
                          }
                        >
                          <div className="h-full w-full transition-transform duration-400 ease-in-out group-hover:scale-105">
                            <ImageWithLoading
                              src={image}
                              alt={`${hotelName} - Image ${imageIndex + 1}`}
                            />
                          </div>
                        </a>
                        {showOverlay && (
                          <Badge
                            variant="secondary"
                            className="text-muted-foreground bg-background/80 pointer-events-none absolute right-4 bottom-4 z-10 rounded-lg px-1.5 text-sm shadow-md backdrop-blur-md"
                          >
                            <div className="mr-1">
                              <Camera className="text-muted-foreground size-4.5" strokeWidth={2} />
                            </div>
                            {`+${remainingPhotos} photos`}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Remaining images are dynamically injected into lightbox on open to optimize initial DOM size */}
      </div>
    </>
  )
})

ImageGallery.displayName = 'ImageGallery'

export default ImageGallery
