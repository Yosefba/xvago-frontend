import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Box, Chip, IconButton } from '@mui/material';
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { renderToStaticMarkup } from 'react-dom/server';
import { Close } from '@mui/icons-material';
import useEmblaCarousel from 'embla-carousel-react';

interface RoomImageProps {
  images: string[];
  roomName: string;
}

// Dynamic import for GLightbox (kept for full-screen viewing)
const loadGLightbox = async () => {
  const GLightboxModule = await import('glightbox');
  // CSS is imported via global styles in layout or loaded by glightbox automatically
  return GLightboxModule.default;
};

// Lazy load image component
const LazyImage: React.FC<{
  src: string;
  alt: string;
  onError: (e: React.SyntheticEvent<HTMLImageElement>) => void;
  isHovered: boolean;
}> = ({ src, alt, onError, isHovered }) => {
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '50px' },
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={imgRef}
      component="img"
      src={isInView ? src : undefined}
      alt={alt}
      loading="lazy"
      sx={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transition: 'transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1)',
        transform: isHovered ? 'scale(1.06)' : 'scale(1)',
        filter: isHovered ? 'brightness(0.95)' : 'brightness(1)',
        backgroundColor: theme => theme.palette.grey[100],
      }}
      onError={onError}
    />
  );
};

export const RoomImage: React.FC<RoomImageProps> = React.memo(
  ({ images, roomName }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [emblaRef, emblaApi] = useEmblaCarousel({
      loop: true,
      dragFree: false,
      containScroll: 'trimSnaps',
    });
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(false);
    const lightboxRef = useRef<any>(null);
    const galleryRef = useRef<HTMLDivElement>(null);

    // Memoize event handlers
    const handleMouseEnter = useCallback(() => setIsHovered(true), []);
    const handleMouseLeave = useCallback(() => setIsHovered(false), []);
    const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
      e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>';
    }, []);

    // Memoize high-res image URLs
    const highResImages = useMemo(() => images.map(img => img.replace('{size}', '1920x1080')), [images]);

    // Carousel navigation callbacks
    const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
    const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

    const onSelect = useCallback(() => {
      if (!emblaApi) return;
      setSelectedIndex(emblaApi.selectedScrollSnap());
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    }, [emblaApi]);

    // Update carousel state on change
    useEffect(() => {
      if (!emblaApi) return;
      onSelect();
      emblaApi.on('select', onSelect);
      emblaApi.on('reInit', onSelect);
      return () => {
        emblaApi.off('select', onSelect);
        emblaApi.off('reInit', onSelect);
      };
    }, [emblaApi, onSelect]);

    // Initialize GLightbox for full-screen viewing
    useEffect(() => {
      let isMounted = true;

      const initLightbox = async () => {
        if (!galleryRef.current) return;

        const galleryElements = galleryRef.current.querySelectorAll('.glightbox-room');
        if (galleryElements.length === 0) return;

        try {
          const GLightbox = await loadGLightbox();

          if (!isMounted) return;

          lightboxRef.current = GLightbox({
            selector: '.glightbox-room',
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
              close: renderToStaticMarkup(<Close />),
              next: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>',
              prev: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>',
            },
          });
        } catch (error) {
          console.error('Failed to load GLightbox:', error);
        }
      };

      initLightbox();

      return () => {
        isMounted = false;
        if (lightboxRef.current) {
          lightboxRef.current.destroy();
          lightboxRef.current = null;
        }
      };
    }, [highResImages]);

    if (!images || images.length === 0) {
      return null;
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

        <Box
          ref={galleryRef}
          sx={{
            position: 'relative',
            width: '100%',
            height: { xs: 240, md: 300 },
            overflow: 'hidden',
            backgroundColor: theme => theme.palette.grey[50],
            borderRadius: { xs: 0, md: 4 },
          }}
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
                    className="glightbox-room"
                    data-gallery={`room-${roomName.replace(/\s+/g, '-')}`}
                    data-title={`${roomName} - Image ${index + 1}`}
                    data-description={`Image ${index + 1} of ${images.length}`}
                    aria-label={`View ${roomName} image ${index + 1} of ${images.length}`}
                    style={{ display: 'block', width: '100%', height: '100%', cursor: 'pointer' }}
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
              <IconButton
                onClick={e => {
                  e.preventDefault();
                  scrollPrev();
                }}
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  position: 'absolute',
                  left: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(255, 255, 255, 1)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                  opacity: canScrollPrev ? (isHovered ? 1 : 0) : 0,
                  transition: 'all 0.2s ease',
                  zIndex: 10,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    transform: 'translateY(-50%) scale(1.1)',
                  },
                  '&:disabled': {
                    opacity: 0,
                  },
                }}
                disabled={!canScrollPrev}
              >
                <ChevronLeft size={16} />
              </IconButton>

              <IconButton
                onClick={e => {
                  e.preventDefault();
                  scrollNext();
                }}
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                  opacity: canScrollNext ? (isHovered ? 1 : 0) : 0,
                  transition: 'all 0.2s ease',
                  zIndex: 10,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    transform: 'translateY(-50%) scale(1.1)',
                  },
                  '&:disabled': {
                    opacity: 0,
                  },
                }}
                disabled={!canScrollNext}
              >
                <ChevronRight size={16} />
              </IconButton>
            </>
          )}

          {/* Progress Dots */}
          {images.length > 1 && (
            <Box
              sx={{
                display: { xs: 'flex' },
                position: 'absolute',
                bottom: 8,
                left: '50%',
                transform: 'translateX(-50%)',
                gap: 0.75,
                zIndex: 10,
                pointerEvents: 'none',
              }}
            >
              {images.map((_, index) => (
                <Box
                  key={index}
                  sx={{
                    width: selectedIndex === index ? 20 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: selectedIndex === index ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.5)',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                  }}
                />
              ))}
            </Box>
          )}

          {/* Overlay gradient for better badge visibility */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '40%',
              background: 'linear-gradient(to top, rgba(0, 0, 0, 0.15), transparent)',
              pointerEvents: 'none',
              opacity: isHovered ? 0.6 : 0.3,
              transition: 'opacity 0.3s ease',
            }}
          />

          {/* Photo Count Badge & Current Index - Desktop Only */}
          {images.length > 1 && (
            <Chip
              component={motion.div}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 0.61, 0.36, 1] }}
              icon={<Camera size={16} className="text-muted-foreground" style={{ strokeWidth: 2 }} />}
              label={`${selectedIndex + 1}/${images.length}`}
              sx={{
                display: { xs: 'none', md: 'flex' },
                position: 'absolute',
                bottom: 14,
                right: 14,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(8px)',
                color: 'text.primary',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                pointerEvents: 'none',
                borderRadius: 3,
                zIndex: 5,
                '& .MuiChip-icon': {
                  color: 'text.primary',
                },
              }}
            />
          )}
        </Box>
      </>
    );
  },
  // Custom comparison: only re-render if images or roomName actually changed
  (prevProps, nextProps) => {
    return (
      prevProps.roomName === nextProps.roomName &&
      prevProps.images.length === nextProps.images.length &&
      prevProps.images[0] === nextProps.images[0]
    );
  },
);

RoomImage.displayName = 'RoomImage';
