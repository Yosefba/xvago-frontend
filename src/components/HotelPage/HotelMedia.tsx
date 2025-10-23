import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Grid,
  IconButton,
  Skeleton,
  useTheme,
  useMediaQuery,
  Dialog,
  AppBar,
  Toolbar,
  Typography,
  Slide,
} from '@mui/material';
import {
  Close as CloseIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ZoomIn as ZoomInIcon,
} from '@mui/icons-material';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Thumbs, FreeMode, Zoom } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import 'swiper/css/zoom';
import { TransitionProps } from '@mui/material/transitions';
import { EnrichedApiHotel } from '../../types/booking-api';

export interface Image {
  characteristicCode: string;
  imageTypeCode: string;
  order: number;
  path: string;
  roomCode: string;
  roomType: string;
  type: string;
  visualOrder: number;
  PMSRoomCode: string;
}



const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const HotelMedia = ({ hotel }: { hotel: EnrichedApiHotel }) => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [openGallery, setOpenGallery] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState({});
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const mainSwiperRef = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'lg'));

  const handleOpenGallery = (index: number) => {
    setSelectedImageIndex(index);
    setOpenGallery(true);
  };

  const handleCloseGallery = () => {
    setOpenGallery(false);
    setZoomEnabled(false);
  };

  const handleImageLoad = (index: number) => {
    setImagesLoaded(prev => ({ ...prev, [index]: true }));
  };

  const handleNext = () => {
    if (mainSwiperRef.current && mainSwiperRef.current.swiper) {
      mainSwiperRef.current.swiper.slideNext();
    }
  };

  const handlePrev = () => {
    if (mainSwiperRef.current && mainSwiperRef.current.swiper) {
      mainSwiperRef.current.swiper.slidePrev();
    }
  };

  const getThumbnailSlidesPerView = () => {
    if (isMobile) return 4;
    if (isTablet) return 6;
    return 8;
  };

  // Preload images with lazy loading strategy
  useEffect(() => {
    if (hotel.images?.length) {
      const preloadImages = () => {
        hotel.images.forEach((img, index) => {
          if (index < 5) { // Preload first 5 images immediately
            const image = new window.Image();
            image.src = `https://photos.hotelbeds.com/giata/bigger/${img.path}`;
            image.onload = () => handleImageLoad(index);
          }
        });
      };
      preloadImages();
    }
  }, [hotel.images]);

  if (!hotel.images?.length) {
    return (
      <Box sx={{ width: '100%', height: 300 }}>
        <Skeleton variant="rectangular" width="100%" height={300} />
      </Box>
    );
  }

  const mainImageUrl = (img: Image) => 
    `https://photos.hotelbeds.com/giata/bigger/${img.path}`;

  const thumbnailUrl = (img: Image) => 
    `https://photos.hotelbeds.com/giata/bigger/${img.path}`;

  return (
    <Box sx={{ width: '100%' }}>
      {/* Main Image Swiper */}
      <Box sx={{ position: 'relative', mb: 2 }}>
        <Swiper
          ref={mainSwiperRef}
          spaceBetween={10}
          navigation={!isMobile}
          thumbs={{ swiper: thumbsSwiper }}
          modules={[Navigation, Thumbs, Zoom]}
          zoom={zoomEnabled}
          initialSlide={selectedImageIndex}
          onSlideChange={(swiper) => setSelectedImageIndex(swiper.activeIndex)}
          style={{ borderRadius: '8px' }}
        >
          {hotel.images.map((img, index) => (
            <SwiperSlide key={index}>
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: isMobile ? 300 : 400,
                  cursor: 'pointer',
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}
                onClick={() => handleOpenGallery(index)}
              >
                {!imagesLoaded[index] && (
                  <Skeleton
                    variant="rectangular"
                    width="100%"
                    height="100%"
                    sx={{ position: 'absolute', top: 0, left: 0 }}
                  />
                )}
                <img
                  src={mainImageUrl(img)}
                  alt={`Hotel image ${index + 1}`}
                  loading={index < 3 ? 'eager' : 'lazy'}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: imagesLoaded[index] ? 1 : 0,
                    transition: 'opacity 0.3s ease-in-out',
                  }}
                  onLoad={() => handleImageLoad(index)}
                />
                <IconButton
                  sx={{
                    position: 'absolute',
                    bottom: 8,
                    right: 8,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    },
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomEnabled(!zoomEnabled);
                  }}
                >
                  <ZoomInIcon />
                </IconButton>
              </Box>
            </SwiperSlide>
          ))}
        </Swiper>
      </Box>

      {/* Thumbnail Swiper */}
      {hotel.images.length > 1 && (
        <Box sx={{ mt: 2 }}>
          <Swiper
            onSwiper={setThumbsSwiper}
            spaceBetween={8}
            slidesPerView={getThumbnailSlidesPerView()}
            freeMode={true}
            watchSlidesProgress={true}
            modules={[FreeMode, Navigation, Thumbs]}
          >
            {hotel.images.map((img, index) => (
              <SwiperSlide key={index}>
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: 80,
                    cursor: 'pointer',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    border: selectedImageIndex === index ? 
                      `2px solid ${theme.palette.primary.main}` : 
                      '2px solid transparent',
                    transition: 'border-color 0.2s ease-in-out',
                    opacity: selectedImageIndex === index ? 1 : 0.7,
                    '&:hover': {
                      opacity: 1,
                    },
                  }}
                  onClick={() => {
                    if (mainSwiperRef.current && mainSwiperRef.current.swiper) {
                      mainSwiperRef.current.swiper.slideTo(index);
                    }
                  }}
                >
                  <img
                    src={thumbnailUrl(img)}
                    alt={`Thumbnail ${index + 1}`}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>
      )}

      {/* Fullscreen Gallery Dialog */}
      <Dialog
        fullScreen
        open={openGallery}
        onClose={handleCloseGallery}
        TransitionComponent={Transition}
      >
        <AppBar sx={{ position: 'relative', backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
          <Toolbar>
            <Typography variant="h6" sx={{ flex: 1 }}>
              {selectedImageIndex + 1} / {hotel.images.length}
            </Typography>
            <IconButton
              edge="end"
              color="inherit"
              onClick={handleCloseGallery}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Box sx={{ 
          flex: 1, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          backgroundColor: 'black',
          position: 'relative',
        }}>
          <IconButton
            sx={{
              position: 'absolute',
              left: 16,
              zIndex: 10,
              color: 'white',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
              },
            }}
            onClick={handlePrev}
            disabled={selectedImageIndex === 0}
          >
            <ChevronLeftIcon />
          </IconButton>

          <Box sx={{ maxWidth: '90vw', maxHeight: '90vh' }}>
            <img
              src={mainImageUrl(hotel.images[selectedImageIndex])}
              alt={`Hotel image ${selectedImageIndex + 1}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
              }}
            />
          </Box>

          <IconButton
            sx={{
              position: 'absolute',
              right: 16,
              zIndex: 10,
              color: 'white',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
              },
            }}
            onClick={handleNext}
            disabled={selectedImageIndex === hotel.images.length - 1}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>

        {/* Thumbnail strip in fullscreen mode */}
        {hotel.images.length > 1 && (
          <Box sx={{ 
            padding: 2, 
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            overflowX: 'auto',
          }}>
            <Grid container spacing={1} justifyContent="center">
              {hotel.images.map((img, index) => (
                <Grid item key={index}>
                  <Box
                    sx={{
                      width: 60,
                      height: 60,
                      cursor: 'pointer',
                      borderRadius: '4px',
                      overflow: 'hidden',
                      border: selectedImageIndex === index ? 
                        `2px solid ${theme.palette.primary.main}` : 
                        '2px solid transparent',
                      opacity: selectedImageIndex === index ? 1 : 0.6,
                      '&:hover': {
                        opacity: 1,
                      },
                    }}
                    onClick={() => setSelectedImageIndex(index)}
                  >
                    <img
                      src={thumbnailUrl(img)}
                      alt={`Thumbnail ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Dialog>
    </Box>
  );
};

export default HotelMedia;
