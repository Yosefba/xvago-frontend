import { useEffect, useRef, memo, useMemo } from 'react';
import { Box, Grid, styled } from '@mui/material';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

// Styled Components
const ImageContainer = styled(Box)({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  borderRadius: '12px',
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

const StyledImage = styled('img')({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
});

// Helper function to generate image URLs with different sizes
const getImageUrl = (url: string, size: string): string => {
  return url.replace('{size}', size);
};

// Main ImageGallery Component
interface ImageGalleryProps {
  rawImages: string[];
  hotelName?: string;
}

const ImageGallery = memo(({ rawImages, hotelName = 'Hotel' }: ImageGalleryProps) => {
  const galleryRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<PhotoSwipeLightbox | null>(null);

  // Memoize image URLs
  const images = useMemo(() => rawImages.map(img => getImageUrl(img, '640x400')), [rawImages]);
  const highResImages = useMemo(() => rawImages.map(img => getImageUrl(img, '1920x1080')), [rawImages]);

  const [mainImage, ...gridImages] = images;
  const displayedGridImagesDesktop = useMemo(() => gridImages.slice(0, 6), [gridImages]);
  const displayedGridImagesMobile = useMemo(() => gridImages.slice(0, 2), [gridImages]);
  const remainingPhotosDesktop = images.length - 7;
  const remainingPhotosMobile = images.length - 3;

  // Initialize PhotoSwipe
  useEffect(() => {
    if (!galleryRef.current) return;

    // Create PhotoSwipe lightbox instance
    const lightbox = new PhotoSwipeLightbox({
      gallery: galleryRef.current,
      children: 'a',
      pswpModule: () => import('photoswipe'),

      // UI options
      showHideAnimationType: 'zoom', // Zoom in effect when opening
      zoom: true,
      pinchToClose: true,
      closeOnVerticalDrag: true,
      padding: { top: 30, bottom: 120, left: 10, right: 10 }, // Extra bottom padding for thumbnails

      // Appearance
      bgOpacity: 0.95,
      spacing: 0.12,

      // Controls
      arrowKeys: true,
      wheelToZoom: false, // Disable scroll wheel zoom

      // Preload neighboring images
      preload: [1, 2],

      // Initial zoom level
      initialZoomLevel: 'fit',
      secondaryZoomLevel: 2,
      maxZoomLevel: 3,

      // Click behavior
      clickToCloseNonZoomable: false,
      tapAction: point => {
        const pswp = lightboxRef.current?.pswp;
        if (!pswp || !pswp.currSlide) return;

        const slide = pswp.currSlide;

        // Check if image is zoomed
        if (slide.currZoomLevel > slide.zoomLevels.fit) {
          // If zoomed in, zoom out on click
          slide.zoomTo(slide.zoomLevels.fit, point, 300);
        } else {
          // If not zoomed, zoom in on click at the clicked point
          slide.zoomTo(slide.zoomLevels.secondary || 2, point, 300);
        }
      },
      doubleTapAction: false, // Disable double tap to prevent conflicts
    });

    // Add thumbnail navigation UI
    lightbox.on('uiRegister', () => {
      const pswp = lightboxRef.current?.pswp;
      if (!pswp) return;

      // Create thumbnail container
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

          // Add webkit scrollbar styles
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

          // Create thumbnails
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

          // Update active thumbnail on slide change
          const updateActiveThumbnail = () => {
            const thumbs = el.querySelectorAll('div[style*="width: 70px"]');
            thumbs.forEach((thumb, index) => {
              if (index === pswp.currIndex) {
                (thumb as HTMLElement).style.border = '3px solid white';
                (thumb as HTMLElement).style.opacity = '1';
                (thumb as HTMLElement).style.transform = 'scale(1.1)';
                // Scroll thumbnail into view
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
          updateActiveThumbnail(); // Set initial state
        },
      });
    });

    // Initialize the lightbox
    lightbox.init();
    lightboxRef.current = lightbox;

    return () => {
      if (lightboxRef.current) {
        lightboxRef.current.destroy();
        lightboxRef.current = null;
      }
    };
  }, [images]);

  // Prepare PhotoSwipe items data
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



          /* Ensure only one image is visible */
          .pswp__item {
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
          }
        `}
      </style>

      <Box sx={{ maxWidth: '1400px', margin: '0 auto' }} ref={galleryRef}>
        <Grid container spacing={0.5} sx={{ height: { xs: 'auto', md: 'auto' } }}>
          {/* Main Featured Image - Left Side */}
          <Grid size={{ xs: 12, md: 5 }}>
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
                <StyledImage src={mainImage} alt={`${hotelName} - Main view`} loading="eager" />
              </a>
            </ImageContainer>
          </Grid>

          {/* Grid of Images - Right Side - 2 on mobile, 6 on desktop */}
          <Grid size={{ xs: 12, md: 7 }}>
            {/* Desktop: 6 images in 3x2 grid */}
            <Grid container spacing={0.5} sx={{ height: '100%', display: { xs: 'none', md: 'flex' } }}>
              {displayedGridImagesDesktop.map((image, index) => {
                const imageIndex = index + 1;
                const isLastImage = index === 5;
                const showOverlay = isLastImage && remainingPhotosDesktop > 0;

                return (
                  <Grid size={{ xs: 6, sm: 4 }} key={index}>
                    <ImageContainer sx={{ height: { xs: '140px', sm: '180px', md: '220px' } }}>
                      <a
                        href={photoswipeItems[imageIndex]?.src || image}
                        data-pswp-width={photoswipeItems[imageIndex]?.width || 1920}
                        data-pswp-height={photoswipeItems[imageIndex]?.height || 1080}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}
                        aria-label={
                          showOverlay ? `View all ${images.length} photos` : `View ${hotelName} image ${imageIndex + 1} of ${images.length}`
                        }
                      >
                        <StyledImage src={image} alt={`${hotelName} - Image ${imageIndex + 1}`} loading="lazy" />
                        {showOverlay && <Overlay className="overlay">+{remainingPhotosDesktop} photos</Overlay>}
                      </a>
                    </ImageContainer>
                  </Grid>
                );
              })}
            </Grid>

            {/* Mobile: 2 images side by side */}
            <Grid container spacing={0.5} sx={{ display: { xs: 'flex', md: 'none' } }}>
              {displayedGridImagesMobile.map((image, index) => {
                const imageIndex = index + 1;
                const isLastImage = index === 1;
                const showOverlay = isLastImage && remainingPhotosMobile > 0;

                return (
                  <Grid size={6} key={index}>
                    <ImageContainer sx={{ height: '140px' }}>
                      <a
                        href={photoswipeItems[imageIndex]?.src || image}
                        data-pswp-width={photoswipeItems[imageIndex]?.width || 1920}
                        data-pswp-height={photoswipeItems[imageIndex]?.height || 1080}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}
                        aria-label={
                          showOverlay ? `View all ${images.length} photos` : `View ${hotelName} image ${imageIndex + 1} of ${images.length}`
                        }
                      >
                        <StyledImage src={image} alt={`${hotelName} - Image ${imageIndex + 1}`} loading="lazy" />
                        {showOverlay && <Overlay className="overlay">+{remainingPhotosMobile} photos</Overlay>}
                      </a>
                    </ImageContainer>
                  </Grid>
                );
              })}
            </Grid>
          </Grid>
        </Grid>

        {/* Hidden links for remaining images (for PhotoSwipe gallery) */}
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
