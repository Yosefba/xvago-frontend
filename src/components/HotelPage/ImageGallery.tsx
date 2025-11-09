import { useEffect, useRef, memo, useMemo, useState } from 'react';
import { Box, Grid, styled, Skeleton, IconButton, Tooltip } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';
import { useFavorites } from '../../context/FavoritesContext';

// Styled Components
const ImageContainer = styled(Box)({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  cursor: 'pointer',
  transition: 'box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)',
  },
  '&:hover img': {
    transform: 'scale(1.05)',
    filter: 'brightness(1.1)',
  },
  '&:hover .overlay': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});

const Overlay = styled(Box)({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'white',
  fontSize: '1.5rem',
  fontWeight: 600,
  transition: 'background-color 0.3s ease',
});

const StyledImage = styled('img')(({ loaded }: { loaded?: boolean }) => ({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  opacity: loaded ? 1 : 0,
  transform: loaded ? 'scale(1)' : 'scale(0.95)',
}));

const ImageWrapper = styled(Box)(({ delay }: { delay: number }) => ({
  position: 'relative',
  width: '100%',
  height: '100%',
  animation: `fadeInScale 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms forwards`,
  opacity: 0,
  '@keyframes fadeInScale': {
    '0%': {
      opacity: 0,
      transform: 'scale(0.95) translateY(10px)',
    },
    '100%': {
      opacity: 1,
      transform: 'scale(1) translateY(0)',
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
  borderRadius: 0,
});

// Helper function to generate image URLs with different sizes
const getImageUrl = (url: string, size: string): string => {
  return url.replace('{size}', size);
};

// Image component with loading state
interface ImageWithLoadingProps {
  src: string;
  alt: string;
  loading?: 'eager' | 'lazy';
  onLoad?: () => void;
}

const ImageWithLoading = memo(({ src, alt, loading = 'lazy', onLoad }: ImageWithLoadingProps) => {
  const [loaded, setLoaded] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);

  const handleLoad = () => {
    setLoaded(true);
    setTimeout(() => setShowSkeleton(false), 300);
    onLoad?.();
  };

  return (
    <>
      {showSkeleton && <StyledSkeleton variant="rectangular" animation="wave" />}
      <StyledImage src={src} alt={alt} loading={loading} loaded={loaded} onLoad={handleLoad} />
    </>
  );
});

ImageWithLoading.displayName = 'ImageWithLoading';

// Main ImageGallery Component
interface ImageGalleryProps {
  rawImages: string[];
  hotelName?: string;
  hotelHid?: number;
}

const ImageGallery = memo(({ rawImages, hotelName = 'Hotel', hotelHid }: ImageGalleryProps) => {
  const galleryRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<PhotoSwipeLightbox | null>(null);
  const [imagesLoaded, setImagesLoaded] = useState<boolean[]>([]);
  const { isFavorite, toggleFavorite } = useFavorites();

  const isFavorited = hotelHid ? isFavorite(hotelHid) : false;

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hotelHid) {
      await toggleFavorite(hotelHid);
    }
  };

  // Memoize image URLs
  const images = useMemo(() => rawImages.map(img => getImageUrl(img, '640x400')), [rawImages]);
  const highResImages = useMemo(() => rawImages.map(img => getImageUrl(img, '1920x1080')), [rawImages]);

  const [mainImage, ...gridImages] = images;
  const displayedGridImagesDesktop = useMemo(() => gridImages.slice(0, 6), [gridImages]);
  const displayedGridImagesMobile = useMemo(() => gridImages.slice(0, 2), [gridImages]);
  const remainingPhotosDesktop = images.length - 7;
  const remainingPhotosMobile = images.length - 3;

  // Initialize loaded state
  useEffect(() => {
    setImagesLoaded(new Array(images.length).fill(false));
  }, [images.length]);

  const handleImageLoad = (index: number) => {
    setImagesLoaded(prev => {
      const newState = [...prev];
      newState[index] = true;
      return newState;
    });
  };

  // Initialize PhotoSwipe
  useEffect(() => {
    if (!galleryRef.current) return;

    const lightbox = new PhotoSwipeLightbox({
      gallery: galleryRef.current,
      children: 'a',
      pswpModule: () => import('photoswipe'),
      showHideAnimationType: 'zoom',
      zoom: true,
      pinchToClose: true,
      closeOnVerticalDrag: true,
      padding: { top: 30, bottom: 120, left: 10, right: 10 },
      bgOpacity: 0.95,
      spacing: 0.12,
      arrowKeys: true,
      wheelToZoom: false,
      preload: [1, 2],
      initialZoomLevel: 'fit',
      secondaryZoomLevel: 2,
      maxZoomLevel: 3,
      clickToCloseNonZoomable: false,
      tapAction: point => {
        const pswp = lightboxRef.current?.pswp;
        if (!pswp || !pswp.currSlide) return;
        const slide = pswp.currSlide;
        if (slide.currZoomLevel > slide.zoomLevels.fit) {
          slide.zoomTo(slide.zoomLevels.fit, point, 300);
        } else {
          slide.zoomTo(slide.zoomLevels.secondary || 2, point, 300);
        }
      },
      doubleTapAction: false,
    });

    lightbox.on('uiRegister', () => {
      const pswp = lightboxRef.current?.pswp;
      if (!pswp) return;

      pswp.ui?.registerElement({
        name: 'thumbnail-strip',
        order: 9,
        isButton: false,
        appendTo: 'root',
        onInit: el => {
          el.style.cssText = `
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 8px;
            padding: 12px;
            background: rgba(0, 0, 0, 0.7);
            border-radius: 12px;
            backdrop-filter: blur(10px);
            max-width: 90%;
            overflow-x: auto;
            scrollbar-width: thin;
            scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
            z-index: 20;
          `;

          const style = document.createElement('style');
          style.textContent = `
            .pswp__thumbnail-strip::-webkit-scrollbar {
              height: 6px;
            }
            .pswp__thumbnail-strip::-webkit-scrollbar-track {
              background: transparent;
            }
            .pswp__thumbnail-strip::-webkit-scrollbar-thumb {
              background: rgba(255, 255, 255, 0.3);
              border-radius: 3px;
            }
            .pswp__thumbnail-strip::-webkit-scrollbar-thumb:hover {
              background: rgba(255, 255, 255, 0.5);
            }
          `;
          el.appendChild(style);
          el.classList.add('pswp__thumbnail-strip');

          images.forEach((imgSrc, index) => {
            const thumb = document.createElement('div');
            thumb.style.cssText = `
              width: 70px;
              height: 70px;
              flex-shrink: 0;
              cursor: pointer;
              border-radius: 6px;
              overflow: hidden;
              border: 3px solid transparent;
              opacity: 0.6;
              transition: all 0.2s ease;
              position: relative;
            `;

            const img = document.createElement('img');
            img.src = imgSrc;
            img.alt = `Thumbnail ${index + 1}`;
            img.style.cssText = `
              width: 100%;
              height: 100%;
              object-fit: cover;
            `;

            thumb.appendChild(img);

            thumb.addEventListener('click', e => {
              e.stopPropagation();
              pswp.goTo(index);
            });

            thumb.addEventListener('mouseenter', () => {
              if (pswp.currIndex !== index) {
                thumb.style.opacity = '1';
                thumb.style.transform = 'scale(1.05)';
              }
            });

            thumb.addEventListener('mouseleave', () => {
              if (pswp.currIndex !== index) {
                thumb.style.opacity = '0.6';
                thumb.style.transform = 'scale(1)';
              }
            });

            el.appendChild(thumb);
          });

          const updateActiveThumbnail = () => {
            const thumbs = el.querySelectorAll('div[style*="width: 70px"]');
            thumbs.forEach((thumb, index) => {
              if (index === pswp.currIndex) {
                (thumb as HTMLElement).style.border = '3px solid white';
                (thumb as HTMLElement).style.opacity = '1';
                (thumb as HTMLElement).style.transform = 'scale(1.1)';
                thumb.scrollIntoView({
                  behavior: 'smooth',
                  block: 'nearest',
                  inline: 'center',
                });
              } else {
                (thumb as HTMLElement).style.border = '3px solid transparent';
                (thumb as HTMLElement).style.opacity = '0.6';
                (thumb as HTMLElement).style.transform = 'scale(1)';
              }
            });
          };

          pswp.on('change', updateActiveThumbnail);
          updateActiveThumbnail();
        },
      });
    });

    lightbox.init();
    lightboxRef.current = lightbox;

    return () => {
      if (lightboxRef.current) {
        lightboxRef.current.destroy();
        lightboxRef.current = null;
      }
    };
  }, [images]);

  const photoswipeItems = useMemo(() => {
    return highResImages.map((url, index) => ({
      src: url,
      width: 1920,
      height: 1080,
      alt: `${hotelName} - Image ${index + 1}`,
    }));
  }, [highResImages, hotelName]);

  return (
    <>
      <style>
        {`
          .pswp__img {
            image-rendering: -webkit-optimize-contrast;
            image-rendering: crisp-edges;
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
          }
          .pswp--zoomed-in .pswp__img {
            cursor: grab;
          }
          .pswp--zoomed-in .pswp__img:active {
            cursor: grabbing;
          }
          .pswp:not(.pswp--zoomed-in) .pswp__img {
            cursor: zoom-in;
          }
          .pswp__item {
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
          }
        `}
      </style>

      <Box sx={{ maxWidth: '1400px', margin: '0 auto' }} ref={galleryRef}>
        <Grid container spacing={0.5} sx={{ height: { xs: 'auto', md: 'auto' } }}>
          {/* Main Featured Image */}
          <Grid size={{ xs: 12, md: 5 }}>
            <ImageWrapper delay={0}>
              <ImageContainer sx={{ height: { xs: '280px', sm: '320px', md: '100%' } }}>
                <a
                  href={photoswipeItems[0]?.src || mainImage}
                  data-pswp-width={photoswipeItems[0]?.width || 1920}
                  data-pswp-height={photoswipeItems[0]?.height || 1080}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}
                  aria-label={`View ${hotelName} image 1 of ${images.length}`}
                >
                  <ImageWithLoading src={mainImage} alt={`${hotelName} - Main view`} loading="eager" onLoad={() => handleImageLoad(0)} />
                </a>
                {/* Favorite Button */}
                {hotelHid && (
                  <Tooltip title={isFavorited ? 'Remove from favorites' : 'Add to favorites'} arrow>
                    <IconButton
                      onClick={handleFavoriteClick}
                      aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                      aria-pressed={isFavorited}
                      sx={{
                        position: 'absolute',
                        bottom: 16,
                        left: 16,
                        width: { xs: 48, sm: 52 },
                        height: { xs: 48, sm: 52 },
                        border: '1.5px solid',
                        borderColor: isFavorited ? '#ef5350' : 'rgba(255, 255, 255, 0.8)',
                        borderRadius: '10px',
                        backgroundColor: isFavorited ? 'rgba(239, 83, 80, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(10px)',
                        boxShadow: isFavorited ? '0 4px 12px rgba(239, 83, 80, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.15)',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        zIndex: 10,
                        '&:hover': {
                          backgroundColor: isFavorited ? 'rgba(239, 83, 80, 1)' : 'rgba(255, 255, 255, 1)',
                          borderColor: isFavorited ? '#e53935' : '#cbd5e1',
                          transform: 'translateY(-2px)',
                          boxShadow: isFavorited ? '0 6px 16px rgba(239, 83, 80, 0.4)' : '0 6px 16px rgba(0, 0, 0, 0.2)',
                        },
                        '&:focus-visible': {
                          outline: '2px solid #1976D2',
                          outlineOffset: '2px',
                        },
                        '&:active': {
                          transform: 'translateY(0)',
                        },
                      }}
                    >
                      {isFavorited ? (
                        <Favorite
                          sx={{
                            fontSize: { xs: 22, sm: 24 },
                            color: '#ffffff',
                            animation: 'heartbeat 0.3s ease',
                            '@keyframes heartbeat': {
                              '0%, 100%': {
                                transform: 'scale(1)',
                              },
                              '50%': {
                                transform: 'scale(1.2)',
                              },
                            },
                          }}
                        />
                      ) : (
                        <FavoriteBorder
                          sx={{
                            fontSize: { xs: 22, sm: 24 },
                            color: '#64748b',
                          }}
                        />
                      )}
                    </IconButton>
                  </Tooltip>
                )}
              </ImageContainer>
            </ImageWrapper>
          </Grid>

          {/* Grid of Images - Desktop */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Grid container spacing={0.5} sx={{ height: '100%', display: { xs: 'none', md: 'flex' } }}>
              {displayedGridImagesDesktop.map((image, index) => {
                const imageIndex = index + 1;
                const isLastImage = index === 5;
                const showOverlay = isLastImage && remainingPhotosDesktop > 0;
                const delay = (index + 1) * 80; // Staggered animation

                return (
                  <Grid size={{ xs: 6, sm: 4 }} key={index}>
                    <ImageWrapper delay={delay}>
                      <ImageContainer sx={{ height: { xs: '140px', sm: '180px', md: '220px' } }}>
                        <a
                          href={photoswipeItems[imageIndex]?.src || image}
                          data-pswp-width={photoswipeItems[imageIndex]?.width || 1920}
                          data-pswp-height={photoswipeItems[imageIndex]?.height || 1080}
                          target="_blank"
                          rel="noreferrer"
                          style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}
                          aria-label={
                            showOverlay
                              ? `View all ${images.length} photos`
                              : `View ${hotelName} image ${imageIndex + 1} of ${images.length}`
                          }
                        >
                          <ImageWithLoading
                            src={image}
                            alt={`${hotelName} - Image ${imageIndex + 1}`}
                            onLoad={() => handleImageLoad(imageIndex)}
                          />
                          {showOverlay && <Overlay className="overlay">+{remainingPhotosDesktop} photos</Overlay>}
                        </a>
                      </ImageContainer>
                    </ImageWrapper>
                  </Grid>
                );
              })}
            </Grid>

            {/* Grid of Images - Mobile */}
            <Grid container spacing={0.5} sx={{ display: { xs: 'flex', md: 'none' } }}>
              {displayedGridImagesMobile.map((image, index) => {
                const imageIndex = index + 1;
                const isLastImage = index === 1;
                const showOverlay = isLastImage && remainingPhotosMobile > 0;
                const delay = (index + 1) * 80;

                return (
                  <Grid size={6} key={index}>
                    <ImageWrapper delay={delay}>
                      <ImageContainer sx={{ height: '140px' }}>
                        <a
                          href={photoswipeItems[imageIndex]?.src || image}
                          data-pswp-width={photoswipeItems[imageIndex]?.width || 1920}
                          data-pswp-height={photoswipeItems[imageIndex]?.height || 1080}
                          target="_blank"
                          rel="noreferrer"
                          style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}
                          aria-label={
                            showOverlay
                              ? `View all ${images.length} photos`
                              : `View ${hotelName} image ${imageIndex + 1} of ${images.length}`
                          }
                        >
                          <ImageWithLoading
                            src={image}
                            alt={`${hotelName} - Image ${imageIndex + 1}`}
                            onLoad={() => handleImageLoad(imageIndex)}
                          />
                          {showOverlay && <Overlay className="overlay">+{remainingPhotosMobile} photos</Overlay>}
                        </a>
                      </ImageContainer>
                    </ImageWrapper>
                  </Grid>
                );
              })}
            </Grid>
          </Grid>
        </Grid>

        {/* Hidden links for remaining images */}
        {remainingPhotosDesktop > 0 && (
          <div style={{ display: 'none' }}>
            {images.slice(7).map((_, index) => {
              const imageIndex = index + 7;
              return (
                <a
                  key={imageIndex}
                  href={photoswipeItems[imageIndex]?.src || highResImages[imageIndex]}
                  data-pswp-width={photoswipeItems[imageIndex]?.width || 1920}
                  data-pswp-height={photoswipeItems[imageIndex]?.height || 1080}
                  target="_blank"
                  rel="noreferrer"
                >
                  Hidden image {imageIndex + 1}
                </a>
              );
            })}
          </div>
        )}
      </Box>
    </>
  );
});

ImageGallery.displayName = 'ImageGallery';

export default ImageGallery;
