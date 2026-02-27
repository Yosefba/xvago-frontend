'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Lightbox, { type Slide } from 'yet-another-react-lightbox'
import Captions from 'yet-another-react-lightbox/plugins/captions'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Fullscreen from 'yet-another-react-lightbox/plugins/fullscreen'
import Share from 'yet-another-react-lightbox/plugins/share'
import Slideshow from 'yet-another-react-lightbox/plugins/slideshow'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'

export interface HotelLightboxSlide extends Slide {
  thumbnail?: string
  title?: string
  description?: string
  download?: {
    url: string
    filename: string
  }
  share?: {
    url?: string
    title?: string
    text?: string
  }
}

interface YarlHotelLightboxProps {
  open: boolean
  index: number
  isMobile: boolean
  slides: HotelLightboxSlide[]
  onClose: () => void
  onView: (index: number) => void
  onSelectIndex: (index: number) => void
}

const FEATURE_RICH_PLUGINS = [
  Captions,
  Counter,
  Fullscreen,
  Share,
  Slideshow,
  Zoom,
] as const

export default function YarlHotelLightbox({
  open,
  index,
  isMobile,
  slides,
  onClose,
  onView,
  onSelectIndex,
}: YarlHotelLightboxProps) {
  const stripRef = useRef<HTMLDivElement>(null)
  const thumbnailButtonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const dragStartRef = useRef<{ x: number; scrollLeft: number } | null>(null)
  const dragDistanceRef = useRef(0)
  const suppressClickUntilRef = useRef(0)
  const [isDraggingStrip, setIsDraggingStrip] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)

  const centerActiveThumbnail = useCallback(
    (behavior: ScrollBehavior) => {
      const strip = stripRef.current
      const activeThumbnail = thumbnailButtonRefs.current[index]
      if (!strip || !activeThumbnail) return

      const centeredLeft =
        activeThumbnail.offsetLeft - (strip.clientWidth - activeThumbnail.clientWidth) / 2
      const maxLeft = Math.max(0, strip.scrollWidth - strip.clientWidth)
      const clampedLeft = Math.max(0, Math.min(centeredLeft, maxLeft))

      strip.scrollTo({ left: clampedLeft, behavior })
    },
    [index]
  )

  useEffect(() => {
    if (!open || slides.length <= 1) return
    const raf = requestAnimationFrame(() => centerActiveThumbnail('auto'))
    return () => cancelAnimationFrame(raf)
  }, [centerActiveThumbnail, open, slides.length])

  useEffect(() => {
    if (!open || slides.length <= 1) return
    centerActiveThumbnail('smooth')
  }, [centerActiveThumbnail, index, open, slides.length])

  useEffect(() => {
    if (!isDraggingStrip) return

    const handleMouseMove = (event: MouseEvent) => {
      const strip = stripRef.current
      const dragStart = dragStartRef.current
      if (!strip || !dragStart) return

      const delta = event.clientX - dragStart.x
      dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(delta))
      strip.scrollLeft = dragStart.scrollLeft - delta
    }

    const handleMouseUp = () => {
      if (dragDistanceRef.current > 6) {
        suppressClickUntilRef.current = Date.now() + 220
      }
      dragDistanceRef.current = 0
      dragStartRef.current = null
      setIsDraggingStrip(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDraggingStrip])

  const handleClose = useCallback(() => {
    setIsZoomed(false)
    onClose()
  }, [onClose])

  return (
    <Lightbox
      open={open}
      close={handleClose}
      index={index}
      slides={slides}
      plugins={FEATURE_RICH_PLUGINS}
      className={`hotel-lightbox ${isZoomed ? 'hotel-lightbox--zoomed' : ''}`}
      on={{
        view: ({ index: viewedIndex }) => {
          setIsZoomed(false)
          onView(viewedIndex)
        },
        zoom: ({ zoom }) => setIsZoomed(zoom > 1.01),
      }}
      animation={{
        fade: 180,
        swipe: 220,
        navigation: 180,
      }}
      controller={{
        closeOnBackdropClick: true,
        closeOnPullDown: true,
      }}
      carousel={{
        preload: isMobile ? 1 : 2,
        finite: slides.length <= 1,
        imageFit: 'contain',
        padding: isMobile ? 0 : '20px',
        spacing: isMobile ? 0 : '12px',
      }}
      captions={{
        hidden: false,
        showToggle: false,
        descriptionTextAlign: 'start',
        descriptionMaxLines: 2,
      }}
      counter={{
        separator: ' / ',
        container: {
          style: {
            top: 'auto',
            left: 'auto',
            right: isMobile ? '10px' : '14px',
            bottom: isMobile ? '82px' : '126px',
            margin: 0,
            padding: '6px 10px',
            borderRadius: '8px',
            background: 'rgba(0, 0, 0, 0.58)',
            backdropFilter: 'blur(4px)',
            color: 'rgba(255, 255, 255, 0.95)',
            fontSize: isMobile ? '12px' : '13px',
            fontWeight: 600,
            lineHeight: 1,
          },
        },
      }}
      fullscreen={{
        auto: false,
      }}
      slideshow={{
        autoplay: false,
        delay: 3200,
      }}
      toolbar={{
        buttons: [
          'slideshow',
          'fullscreen',
          'zoom',
          'share',
          'close',
        ],
      }}
      render={{
        controls: () =>
          slides.length > 1 ? (
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 bg-gradient-to-t from-black/88 via-black/55 to-transparent px-2 pt-10 pb-2 md:px-3 md:pb-3">
              <div
                ref={stripRef}
                className={`pointer-events-auto max-w-full overflow-x-auto overscroll-x-contain select-none rounded-xl md:border md:border-white/18 md:bg-black/72 md:px-3 md:py-2 md:shadow-[0_10px_30px_rgba(0,0,0,0.35)] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                  isDraggingStrip ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                onMouseDown={event => {
                  event.stopPropagation()
                  if (event.button !== 0) return
                  const strip = stripRef.current
                  if (!strip) return
                  dragStartRef.current = { x: event.clientX, scrollLeft: strip.scrollLeft }
                  dragDistanceRef.current = 0
                  setIsDraggingStrip(true)
                }}
                onWheel={event => {
                  event.stopPropagation()
                  const strip = stripRef.current
                  if (!strip) return
                  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
                  strip.scrollLeft += event.deltaY
                  event.preventDefault()
                }}
                onPointerDownCapture={event => event.stopPropagation()}
                onPointerMoveCapture={event => event.stopPropagation()}
                onPointerUpCapture={event => event.stopPropagation()}
                onTouchStartCapture={event => event.stopPropagation()}
                onTouchMoveCapture={event => event.stopPropagation()}
              >
                <div className="flex w-max items-center gap-2">
                  {slides.map((slide, slideIndex) => {
                    const thumbSrc = slide.thumbnail ?? slide.src
                    const isActive = slideIndex === index

                    return (
                      <button
                        key={`${slideIndex}-${thumbSrc}`}
                        ref={node => {
                          thumbnailButtonRefs.current[slideIndex] = node
                        }}
                        type="button"
                        onClick={() => {
                          if (Date.now() < suppressClickUntilRef.current) return
                          onSelectIndex(slideIndex)
                        }}
                        onPointerDown={event => event.stopPropagation()}
                        onPointerUp={event => event.stopPropagation()}
                        aria-label={`Go to image ${slideIndex + 1}`}
                        aria-current={isActive}
                        className={`relative cursor-pointer overflow-hidden rounded-lg border transition-all ${
                          isMobile ? 'h-14 w-[84px]' : 'h-20 w-32'
                        } ${
                          isActive
                            ? 'border-white opacity-100 ring-1 ring-white/55'
                            : 'border-white/30 opacity-75 hover:opacity-95'
                        }`}
                      >
                        <Image
                          src={thumbSrc}
                          alt={slide.alt ?? `Thumbnail ${slideIndex + 1}`}
                          fill
                          sizes={isMobile ? '84px' : '96px'}
                          unoptimized
                          loading="lazy"
                          draggable={false}
                          className="object-cover"
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : null,
      }}
      zoom={{
        maxZoomPixelRatio: isMobile ? 1.8 : 2.5,
        zoomInMultiplier: 2,
        doubleClickMaxStops: 3,
        pinchZoomV4: true,
        scrollToZoom: !isMobile,
      }}
      styles={{
        root: {
          '--yarl__color_backdrop': 'rgba(0, 0, 0, 0.96)',
          '--yarl__color_button': 'rgba(255, 255, 255, 0.88)',
          '--yarl__color_button_active': 'rgba(255, 255, 255, 1)',
        },
      }}
    />
  )
}
