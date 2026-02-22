'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Camera, Heart } from 'lucide-react'
import { useFavorites } from '@/contexts/FavoritesContext'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { HotelLightboxSlide } from './YarlHotelLightbox'

const HotelLightbox = dynamic(() => import('./YarlHotelLightbox'), {
  ssr: false,
  loading: () => null,
})

const GALLERY_OPEN_PARAM = 'gallery'
const GALLERY_PHOTO_PARAM = 'photo'

const getImageUrl = (url: string, size: string): string => {
  return url.replace('{size}', size)
}

const toFileSlug = (value: string): string => {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'hotel'
  )
}

interface ImageWithLoadingProps {
  src: string
  alt: string
  loading?: 'eager' | 'lazy'
}

const ImageWithLoading = memo(({ src, alt, loading = 'lazy' }: ImageWithLoadingProps) => {
  const [loaded, setLoaded] = useState(false)
  const [inView, setInView] = useState(loading === 'eager')
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (loading === 'eager' || inView || !rootRef.current) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      {
        rootMargin: '50px',
        threshold: 0.01,
      }
    )

    observer.observe(rootRef.current)

    return () => {
      observer.disconnect()
    }
  }, [inView, loading])

  return (
    <div ref={rootRef} className="relative h-full w-full">
      <Skeleton
        className={cn(
          'absolute inset-0 h-full w-full rounded-lg transition-opacity duration-200',
          loaded ? 'pointer-events-none opacity-0' : 'opacity-100'
        )}
      />
      {inView && (
        <Image
          src={src}
          sizes="(max-width: 600px) 320px, (max-width: 960px) 640px, 1024px"
          alt={alt}
          loading={loading}
          width={1024}
          height={768}
          unoptimized
          className={cn(
            'h-full w-full transform-gpu object-cover transition-all duration-200 ease-out',
            loaded ? 'scale-100 opacity-100' : 'scale-[0.985] opacity-0'
          )}
          onLoad={() => setLoaded(true)}
        />
      )}
    </div>
  )
})

ImageWithLoading.displayName = 'ImageWithLoading'

interface GalleryPreviewProps {
  mainImage: string
  displayedGridImages: string[]
  totalImages: number
  remainingPhotos: number
  hotelName: string
  hotelHid?: number
  isFavorited: boolean
  onFavoriteClick: (event: React.MouseEvent) => void | Promise<void>
  onOpenLightboxAt: (index: number) => void
  onGalleryIntent: () => void
}

const GalleryPreview = memo(
  ({
    mainImage,
    displayedGridImages,
    totalImages,
    remainingPhotos,
    hotelName,
    hotelHid,
    isFavorited,
    onFavoriteClick,
    onOpenLightboxAt,
    onGalleryIntent,
  }: GalleryPreviewProps) => {
    return (
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-1 md:flex-row">
          <div className="md:w-[50%]">
            <div className="gallery-fade-in-up relative h-full w-full">
              <div className="group relative h-[300px] w-full cursor-pointer overflow-hidden rounded-none transition-transform duration-300 sm:h-[320px] md:h-[450px] md:rounded-lg">
                <button
                  type="button"
                  onClick={() => onOpenLightboxAt(0)}
                  onMouseEnter={onGalleryIntent}
                  onFocus={onGalleryIntent}
                  onTouchStart={onGalleryIntent}
                  className="block h-full w-full cursor-pointer"
                  aria-label={`View ${hotelName} image 1 of ${totalImages}`}
                >
                  <div className="h-full w-full transform-gpu transition-transform duration-200 ease-in-out md:group-hover:scale-105">
                    <ImageWithLoading
                      src={mainImage}
                      alt={`${hotelName} - Main view`}
                      loading="eager"
                    />
                  </div>
                </button>

                {totalImages > 1 && (
                  <Badge
                    variant="secondary"
                    className="text-foreground bg-background/80 pointer-events-none absolute right-3 bottom-[26px] z-10 rounded-md px-1.5 shadow-md backdrop-blur-md md:hidden"
                  >
                    <div className="mr-1">
                      <Camera className="text-muted-foreground h-4.5 w-4.5" strokeWidth={2} />
                    </div>
                    {`1/${totalImages}`}
                  </Badge>
                )}

                {hotelHid && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={onFavoriteClick}
                        variant="ghost"
                        size="icon"
                        aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                        aria-pressed={isFavorited}
                        className={cn(
                          'on-image-icon-button absolute z-10 h-10 w-10 rounded-full transition-colors duration-150',
                          'top-3 right-3 md:top-auto md:right-auto md:bottom-5 md:left-4',
                          'hover:bg-black/45'
                        )}
                      >
                        {isFavorited ? (
                          <Heart
                            className="size-5.5 fill-red-400 text-red-400"
                            strokeWidth={2}
                          />
                        ) : (
                          <Heart className="size-5.5 text-white/95" fill="none" strokeWidth={2} />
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

          <div className="hidden md:block md:h-[450px] md:w-[62%]">
            <div className="grid h-full grid-cols-2 gap-1 md:grid-cols-3 md:grid-rows-2">
              {displayedGridImages.map((image, index) => {
                const imageIndex = index + 1
                const isLastImage = index === 5
                const showOverlay = isLastImage && remainingPhotos > 0
                const delay = (index + 1) * 60

                return (
                  <div
                    key={`${imageIndex}-${image}`}
                    className="gallery-fade-in-up relative h-full w-full"
                    style={{ animationDelay: `${delay}ms` }}
                  >
                    <div className="group relative h-full w-full cursor-pointer overflow-hidden rounded-lg transition-transform duration-300">
                      <button
                        type="button"
                        onClick={() => onOpenLightboxAt(imageIndex)}
                        onMouseEnter={onGalleryIntent}
                        onFocus={onGalleryIntent}
                        className="block h-full w-full cursor-pointer"
                        aria-label={
                          showOverlay
                            ? `View all ${totalImages} photos`
                            : `View ${hotelName} image ${imageIndex + 1} of ${totalImages}`
                        }
                      >
                        <div className="h-full w-full transform-gpu transition-transform duration-300 ease-out group-hover:scale-105">
                          <ImageWithLoading
                            src={image}
                            alt={`${hotelName} - Image ${imageIndex + 1}`}
                          />
                        </div>
                      </button>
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
        </div>
      </div>
    )
  }
)

GalleryPreview.displayName = 'GalleryPreview'

interface ImageGalleryProps {
  rawImages: string[]
  hotelName?: string
  hotelHid?: number
}

const ImageGallery = memo(({ rawImages, hotelName = 'Hotel', hotelHid }: ImageGalleryProps) => {
  const { isFavorite, toggleFavorite } = useFavorites()
  const [isMobile, setIsMobile] = useState(true)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [shouldRenderLightbox, setShouldRenderLightbox] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const syncIsMobile = () => {
      setIsMobile(mediaQuery.matches)
    }

    syncIsMobile()
    mediaQuery.addEventListener('change', syncIsMobile)

    return () => {
      mediaQuery.removeEventListener('change', syncIsMobile)
    }
  }, [])

  const previewImages = useMemo(() => rawImages.map(img => getImageUrl(img, '640x400')), [rawImages])
  const totalImages = previewImages.length

  const getWrappedIndex = useCallback(
    (index: number) => {
      if (totalImages === 0) return 0
      return (index + totalImages) % totalImages
    },
    [totalImages]
  )
  const safeSelectedImageIndex = getWrappedIndex(selectedImageIndex)

  const hotelFileSlug = useMemo(() => toFileSlug(hotelName), [hotelName])

  const lightboxSlides = useMemo<HotelLightboxSlide[]>(() => {
    return rawImages.map((rawImage, index) => {
      const largeImage = getImageUrl(rawImage, '1920x1080')
      const thumbnailImage = getImageUrl(rawImage, '640x400')
      return {
        src: largeImage,
        alt: `${hotelName} - Image ${index + 1}`,
        width: 1920,
        height: 1080,
        srcSet: [
          { src: thumbnailImage, width: 640, height: 400 },
          { src: largeImage, width: 1920, height: 1080 },
        ],
        thumbnail: thumbnailImage,
        title: hotelName,
        description: `Photo ${index + 1} of ${rawImages.length}`,
        download: {
          url: largeImage,
          filename: `${hotelFileSlug}-${index + 1}.jpg`,
        },
        share: {
          url: largeImage,
          title: hotelName,
          text: `Photo ${index + 1} of ${hotelName}`,
        },
      }
    })
  }, [hotelFileSlug, hotelName, rawImages])

  const [mainImage, ...gridImages] = previewImages
  const displayedGridImages = useMemo(() => gridImages.slice(0, 6), [gridImages])
  const remainingPhotos = Math.max(0, totalImages - 7)
  const isFavorited = hotelHid ? isFavorite(hotelHid) : false

  const handleFavoriteClick = useCallback(
    async (event: React.MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()
      if (hotelHid) {
        await toggleFavorite(hotelHid)
      }
    },
    [hotelHid, toggleFavorite]
  )

  const preloadLightbox = useCallback(() => {
    setShouldRenderLightbox(prev => (prev ? prev : true))
  }, [])

  const setLightboxUrlState = useCallback(
    (open: boolean, index: number, mode: 'push' | 'replace' = 'replace') => {
      const url = new URL(window.location.href)
      if (open) {
        url.searchParams.set(GALLERY_OPEN_PARAM, '1')
        url.searchParams.set(GALLERY_PHOTO_PARAM, String(index + 1))
      } else {
        url.searchParams.delete(GALLERY_OPEN_PARAM)
        url.searchParams.delete(GALLERY_PHOTO_PARAM)
      }

      const state = { ...window.history.state, __hotelGalleryLightbox: open }
      if (mode === 'push') {
        window.history.pushState(state, '', url)
      } else {
        window.history.replaceState(state, '', url)
      }
    },
    []
  )

  const readLightboxUrlState = useCallback(() => {
    const url = new URL(window.location.href)
    const open = url.searchParams.get(GALLERY_OPEN_PARAM) === '1'
    const photo = Number(url.searchParams.get(GALLERY_PHOTO_PARAM) ?? '1')
    const index = Number.isFinite(photo) ? photo - 1 : 0
    return { open, index }
  }, [])

  const openLightboxAt = useCallback(
    (index: number) => {
      if (totalImages === 0) return
      const safeIndex = getWrappedIndex(index)

      preloadLightbox()
      setSelectedImageIndex(safeIndex)
      setIsLightboxOpen(true)
      setLightboxUrlState(true, safeIndex, 'push')
    },
    [getWrappedIndex, preloadLightbox, setLightboxUrlState, totalImages]
  )

  const closeLightbox = useCallback(() => {
    const { open: isOpenInUrl } = readLightboxUrlState()
    const hasSyntheticState = Boolean(window.history.state?.__hotelGalleryLightbox)

    setIsLightboxOpen(false)

    if (isOpenInUrl && hasSyntheticState) {
      window.history.back()
      return
    }

    if (isOpenInUrl) {
      setLightboxUrlState(false, safeSelectedImageIndex, 'replace')
    }
  }, [readLightboxUrlState, safeSelectedImageIndex, setLightboxUrlState])

  useEffect(() => {
    const syncFromUrl = () => {
      const { open, index } = readLightboxUrlState()

      if (!open || totalImages === 0) {
        setIsLightboxOpen(false)
        return
      }

      preloadLightbox()
      setSelectedImageIndex(getWrappedIndex(index))
      setIsLightboxOpen(true)
    }

    syncFromUrl()
    window.addEventListener('popstate', syncFromUrl)

    return () => {
      window.removeEventListener('popstate', syncFromUrl)
    }
  }, [getWrappedIndex, preloadLightbox, readLightboxUrlState, totalImages])

  useEffect(() => {
    if (!isLightboxOpen) return
    setLightboxUrlState(true, safeSelectedImageIndex, 'replace')
  }, [isLightboxOpen, safeSelectedImageIndex, setLightboxUrlState])

  if (previewImages.length === 0) {
    return null
  }

  return (
    <>
      <GalleryPreview
        mainImage={mainImage}
        displayedGridImages={displayedGridImages}
        totalImages={totalImages}
        remainingPhotos={remainingPhotos}
        hotelName={hotelName}
        hotelHid={hotelHid}
        isFavorited={isFavorited}
        onFavoriteClick={handleFavoriteClick}
        onOpenLightboxAt={openLightboxAt}
        onGalleryIntent={preloadLightbox}
      />

      {shouldRenderLightbox && (
        <HotelLightbox
          open={isLightboxOpen}
          index={safeSelectedImageIndex}
          isMobile={isMobile}
          slides={lightboxSlides}
          onClose={closeLightbox}
          onView={setSelectedImageIndex}
          onSelectIndex={setSelectedImageIndex}
        />
      )}
    </>
  )
})

ImageGallery.displayName = 'ImageGallery'

export default ImageGallery
