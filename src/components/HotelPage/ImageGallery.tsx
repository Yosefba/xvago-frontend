import { useEffect, useRef, memo, useMemo, useState, useCallback } from 'react';
import { Box, Grid, styled, Skeleton, IconButton, Tooltip, useMediaQuery, useTheme, Chip } from '@mui/material';
import { Close, Favorite, FavoriteBorder } from '@mui/icons-material';
import { useFavorites } from '../../context/FavoritesContext';
import { renderToStaticMarkup } from 'react-dom/server';
import { Camera } from 'lucide-react';

// Dynamic import for GLightbox
const loadGLightbox = async () => {
  const [GLightboxModule] = await Promise.all([import('glightbox'), import('glightbox/dist/css/glightbox.min.css')]);
  return GLightboxModule.default;
};

// Styled Components
const ImageContainer = styled(Box)({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  '&:hover': {
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
  },
  '&:hover img': {
    transform: 'scale(1.05)',
  },
});

const StyledImage = styled('img')(({ loaded }: { loaded?: boolean }) => ({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'all 0.4s ease',
  opacity: loaded ? 1 : 0,
  transform: loaded ? 'scale(1)' : 'scale(0.98)',
}));

const ImageWrapper = styled(Box)(({ delay }: { delay: number }) => ({
  position: 'relative',
  width: '100%',
  height: '100%',
  animation: `fadeIn 0.3s ease ${delay}ms forwards`,
  opacity: 0,
  '@keyframes fadeIn': {
    '0%': {
      opacity: 0,
      transform: 'translateY(10px)',
    },
    '100%': {
      opacity: 1,
      transform: 'translateY(0)',
    },
  },
}));

const StyledSkeleton = styled(Skeleton)({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  transform: 'none',
  borderRadius: '8px',
});

// Helper function
const getImageUrl = (url: string, size: string): string => {
  return url.replace('{size}', size);
};

// Helper to generate srcset
const getSrcSet = (url: string): string => {
  return `${getImageUrl(url, '320x200')} 320w, ${getImageUrl(url, '640x400')} 640w, ${getImageUrl(url, '1024x768')} 1024w`;
};

// Image with loading state using Intersection Observer
interface ImageWithLoadingProps {
  src: string;
  srcSet?: string;
  alt: string;
  loading?: 'eager' | 'lazy';
  onLoad?: () => void;
}

const ImageWithLoading = memo(({ src, srcSet, alt, loading = 'lazy', onLoad }: ImageWithLoadingProps) => {
  const [loaded, setLoaded] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [inView, setInView] = useState(loading === 'eager');
  const imgRef = useRef<HTMLImageElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (loading === 'eager' || !imgRef.current) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px', // Start loading 50px before element enters viewport
        threshold: 0.01,
      },
    );

    observer.observe(imgRef.current);

    return () => {
      observer.disconnect();
    };
  }, [loading]);

  const handleLoad = useCallback(() => {
    setLoaded(true);
    setTimeout(() => setShowSkeleton(false), 300);
    onLoad?.();
  }, [onLoad]);

  return (
    <>
      {showSkeleton && <StyledSkeleton variant="rectangular" animation="wave" />}
      <StyledImage
        ref={imgRef}
        src={inView ? src : undefined}
        srcSet={inView && srcSet ? srcSet : undefined}
        sizes="(max-width: 600px) 320px, (max-width: 960px) 640px, 1024px"
        alt={alt}
        loading={loading}
        loaded={loaded}
        onLoad={handleLoad}
      />
    </>
  );
});

ImageWithLoading.displayName = 'ImageWithLoading';

// Main Component
interface ImageGalleryProps {
  rawImages: string[];
  hotelName?: string;
  hotelHid?: number;
}

const ImageGallery = memo(({ rawImages, hotelName = 'Hotel', hotelHid }: ImageGalleryProps) => {
  const lightboxRef = useRef<any>(null);
  const galleryContainerRef = useRef<HTMLDivElement>(null);
  const { isFavorite, toggleFavorite } = useFavorites();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const isFavorited = hotelHid ? isFavorite(hotelHid) : false;

  const handleFavoriteClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (hotelHid) {
        await toggleFavorite(hotelHid);
      }
    },
    [hotelHid, toggleFavorite],
  );

  const images = useMemo(() => rawImages.map(img => getImageUrl(img, '640x400')), [rawImages]);
  const highResImages = useMemo(() => rawImages.map(img => getImageUrl(img, '1920x1080')), [rawImages]);
  const srcSets = useMemo(() => rawImages.map(img => getSrcSet(img)), [rawImages]);

  const [mainImage, ...gridImages] = images;
  const displayedGridImagesDesktop = useMemo(() => gridImages.slice(0, 6), [gridImages]);
  const displayedGridImagesMobile = useMemo(() => gridImages.slice(0, 2), [gridImages]);
  const displayedGridImages = isMobile ? displayedGridImagesMobile : displayedGridImagesDesktop;
  const remainingPhotosDesktop = images.length - 7;
  const remainingPhotosMobile = images.length - 1;
  const remainingPhotos = isMobile ? remainingPhotosMobile : remainingPhotosDesktop;
  const visibleImagesCount = isMobile ? 1 : 7;

  // Store images in ref to avoid unnecessary re-initialization
  const imagesDataRef = useRef({ highResImages, hotelName, totalImages: images.length });

  useEffect(() => {
    imagesDataRef.current = { highResImages, hotelName, totalImages: images.length };
  }, [highResImages, hotelName, images.length]);

  useEffect(() => {
    let isMounted = true;

    const initLightbox = async () => {
      if (!galleryContainerRef.current) return;

      const galleryElements = galleryContainerRef.current.querySelectorAll('.glightbox-gallery');
      if (galleryElements.length === 0) return;

      try {
        const GLightbox = await loadGLightbox();

        if (!isMounted) return;

        lightboxRef.current = GLightbox({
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
            close: renderToStaticMarkup(<Close />),
            next: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>',
            prev: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>',
          },
        });

        // Add event listener for dynamic image injection
        if (lightboxRef.current) {
          lightboxRef.current.on('open', () => {
            const currentData = imagesDataRef.current;
            const lightboxInstance = lightboxRef.current;

            if (lightboxInstance && currentData.highResImages.length > visibleImagesCount) {
              const elements = lightboxInstance.elements || [];
              const visibleCount = elements.length;

              // Only inject if not already injected
              if (visibleCount === visibleImagesCount) {
                currentData.highResImages.slice(visibleImagesCount).forEach((highResImage, index) => {
                  const imageIndex = index + visibleImagesCount;
                  const slideData = {
                    href: highResImage,
                    type: 'image',
                    alt: `${currentData.hotelName} - Image ${imageIndex + 1}`,
                    title: `${currentData.hotelName} - Image ${imageIndex + 1}`,
                    description: `Image ${imageIndex + 1} of ${currentData.totalImages}`,
                  };
                  lightboxInstance.insertSlide(slideData);
                });
              }
            }
          });
        }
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
  }, []); // Only initialize once

  return (
    <>
      <style>
        {`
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

      <Box ref={galleryContainerRef} sx={{ maxWidth: '1400px', margin: '0 auto' }}>
        <Grid container spacing={1}>
          <Grid size={{ xs: 12, md: 5 }}>
            <ImageWrapper delay={0}>
              <ImageContainer sx={{ height: { xs: '300px', sm: '320px', md: '450px' } }}>
                <a
                  href={highResImages[0]}
                  className="glightbox-gallery"
                  data-gallery="hotel-gallery"
                  data-title={`${hotelName} - Main View`}
                  data-description={`Image 1 of ${images.length}`}
                  aria-label={`View ${hotelName} image 1 of ${images.length}`}
                >
                  <ImageWithLoading src={mainImage} srcSet={srcSets[0]} alt={`${hotelName} - Main view`} loading="eager" />
                </a>
                {isMobile && images.length > 1 && (
                  <Chip
                    icon={<Camera size={16} style={{ color: '#3f3f46', strokeWidth: 2 }} />}
                    label={`1/${images.length}`}
                    sx={{
                      position: 'absolute',
                      bottom: 26,
                      right: 12,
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

                {hotelHid && (
                  <Tooltip title={isFavorited ? 'Remove from favorites' : 'Add to favorites'} arrow>
                    <IconButton
                      onClick={handleFavoriteClick}
                      aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                      aria-pressed={isFavorited}
                      sx={{
                        position: 'absolute',
                        top: { xs: 12, md: 'auto' },
                        bottom: { xs: 'auto', md: 20 },
                        left: { xs: 'auto', md: 16 },
                        right: { xs: 12, md: 'auto' },
                        width: 40,
                        height: 40,
                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                        transition: 'all 0.2s ease',
                        zIndex: 10,

                        '&:hover': {
                          backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        },
                      }}
                    >
                      {isFavorited ? (
                        <Favorite sx={{ fontSize: 22, color: '#e53935' }} />
                      ) : (
                        <FavoriteBorder sx={{ fontSize: 22, color: 'text.secondary' }} />
                      )}
                    </IconButton>
                  </Tooltip>
                )}
              </ImageContainer>
            </ImageWrapper>
          </Grid>

          {!isMobile && (
            <Grid size={{ xs: 12, md: 7 }}>
              <Grid container spacing={1}>
                {displayedGridImages.map((image, index) => {
                  const imageIndex = index + 1;
                  const isLastImage = index === 5;
                  const showOverlay = isLastImage && remainingPhotos > 0;
                  const delay = (index + 1) * 60;

                  return (
                    <Grid size={{ xs: 6, md: 4 }} key={index}>
                      <ImageWrapper delay={delay}>
                        <ImageContainer sx={{ height: { xs: '140px', md: '220px' } }}>
                          <a
                            href={highResImages[imageIndex]}
                            className="glightbox-gallery"
                            data-gallery="hotel-gallery"
                            data-title={`${hotelName} - Image ${imageIndex + 1}`}
                            data-description={`Image ${imageIndex + 1} of ${images.length}`}
                            aria-label={
                              showOverlay
                                ? `View all ${images.length} photos`
                                : `View ${hotelName} image ${imageIndex + 1} of ${images.length}`
                            }
                          >
                            <ImageWithLoading src={image} srcSet={srcSets[imageIndex]} alt={`${hotelName} - Image ${imageIndex + 1}`} />
                          </a>
                          {showOverlay && (
                            <Chip
                              icon={<Camera size={18} style={{ color: '#3f3f46', strokeWidth: 2 }} />}
                              label={`+${remainingPhotos} photos`}
                              sx={{
                                position: 'absolute',
                                bottom: 16,
                                right: 16,
                                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                backdropFilter: 'blur(8px)',
                                color: 'text.secondary',
                                fontSize: '0.9rem',
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                                pointerEvents: 'none',
                                borderRadius: 3,
                                zIndex: 5,
                                '& .MuiChip-icon': {
                                  color: 'text.secondary',
                                },
                              }}
                            />
                          )}
                        </ImageContainer>
                      </ImageWrapper>
                    </Grid>
                  );
                })}
              </Grid>
            </Grid>
          )}
        </Grid>

        {/* Remaining images are dynamically injected into lightbox on open to optimize initial DOM size */}
      </Box>
    </>
  );
});

ImageGallery.displayName = 'ImageGallery';

export default ImageGallery;
