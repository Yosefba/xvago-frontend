import { useState, useRef, useEffect } from 'react';
import {
  Grid,
  Card,
  Box,
  Typography,
  Dialog,
  IconButton,
  Chip,
  Skeleton,
  CardMedia
} from '@mui/material';
import {
  Close as CloseIcon,
  ZoomIn as ZoomIcon,
  Fullscreen as FullscreenIcon
} from '@mui/icons-material';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Thumbs, FreeMode, Zoom, Keyboard, Mousewheel } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import 'swiper/css/zoom';
import { EnrichedApiHotel } from '../../types/booking-api';

const HotelMedia = ({ hotel }: { hotel: EnrichedApiHotel }) => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [openGallery, setOpenGallery] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState({});
  const mainSwiperRef = useRef(null);

  const handleOpenGallery = (index: number) => {
    setSelectedImageIndex(index);
    setOpenGallery(true);
  };

  const handleCloseGallery = () => {
    setOpenGallery(false);
  };

  const handleImageLoad = (index: number) => {
    setImagesLoaded(prev => ({ ...prev, [index]: true }));
  };

  // Preload next images for better UX
  useEffect(() => {
    if (hotel.images?.length) {
      const preloadImages = () => {
        hotel.images.slice(0, 3).forEach((img, index) => {
          const image = new Image();
          image.src = `https://photos.hotelbeds.com/giata/bigger/${img.path}`;
          image.onload = () => handleImageLoad(index);
        });
      };
      preloadImages();
    }
  }, [hotel.images]);

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Card
          sx={{
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            backgroundColor: theme => theme.palette.background.default,
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            },
          }}
        >
          {hotel.images?.length > 0 ? (
            <>
              <Box sx={{ position: 'relative' }}>
                <Swiper
                  ref={mainSwiperRef}
                  modules={[Navigation, Thumbs, Zoom, Keyboard, Mousewheel]}
                  navigation={{
                    nextEl: '.swiper-button-next',
                    prevEl: '.swiper-button-prev',
                  }}
                  thumbs={{ swiper: thumbsSwiper }}
                  zoom={true}
                  keyboard={true}
                  mousewheel={true}
                  style={{
                    width: '100%',
                    height: '450px',
                    '--swiper-navigation-color': '#fff',
                    '--swiper-navigation-size': '28px',
                  }}
                >
                  {hotel.images.map((img, index) => (
                    <SwiperSlide key={img.path}>
                      <div className="swiper-zoom-container">
                        {!imagesLoaded[index] && (
                          <Skeleton
                            variant="rectangular"
                            width="100%"
                            height="100%"
                            animation="wave"
                          />
                        )}
                        <CardMedia
                          component="img"
                          height="450"
                          image={`https://photos.hotelbeds.com/giata/bigger/${img.path}`}
                          alt={`Featured view of ${hotel.name}`}
                          sx={{
                            objectFit: 'cover',
                            width: '100%',
                            aspectRatio: '16/9',
                            cursor: 'zoom-in',
                            backgroundColor: theme => theme.palette.background.default,
                            display: imagesLoaded[index] ? 'block' : 'none',
                            transition: 'transform 0.3s ease',
                            '&:hover': {
                              transform: 'scale(1.02)',
                            },
                          }}
                          onClick={() => handleOpenGallery(index)}
                          onLoad={() => handleImageLoad(index)}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
                
                {/* Custom navigation buttons */}
                <Box
                  className="swiper-button-prev"
                  sx={{
                    left: 16,
                    background: 'rgba(0,0,0,0.4)',
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    '&:after': {
                      fontSize: 20,
                      color: '#fff',
                    },
                    '&:hover': {
                      background: 'rgba(0,0,0,0.6)',
                    },
                  }}
                />
                <Box
                  className="swiper-button-next"
                  sx={{
                    right: 16,
                    background: 'rgba(0,0,0,0.4)',
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    '&:after': {
                      fontSize: 20,
                      color: '#fff',
                    },
                    '&:hover': {
                      background: 'rgba(0,0,0,0.6)',
                    },
                  }}
                />
                
                {/* Image counter */}
                <Chip
                  label={`${selectedImageIndex + 1} / ${hotel.images.length}`}
                  sx={{
                    position: 'absolute',
                    bottom: 16,
                    right: 16,
                    background: 'rgba(0,0,0,0.6)',
                    color: 'white',
                    fontWeight: 500,
                  }}
                />
                
                {/* Zoom indicator */}
                <IconButton
                  sx={{
                    position: 'absolute',
                    bottom: 16,
                    left: 16,
                    background: 'rgba(0,0,0,0.6)',
                    color: 'white',
                  }}
                >
                  <ZoomIcon />
                </IconButton>
              </Box>

              {hotel.images.length > 1 && (
                <Box sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ mb: 1.5, fontWeight: 600, color: 'text.primary' }}
                  >
                    Photo Gallery ({hotel.images.length})
                  </Typography>
                  <Swiper
                    onSwiper={setThumbsSwiper}
                    modules={[Thumbs, FreeMode]}
                    spaceBetween={12}
                    slidesPerView="auto"
                    freeMode={true}
                    watchSlidesProgress
                    style={{ width: '100%', height: '90px' }}
                  >
                    {hotel.images.map((img, index) => (
                      <SwiperSlide key={img.path} style={{ width: '120px' }}>
                        <Card
                          sx={{
                            height: '100%',
                            borderRadius: 2,
                            overflow: 'hidden',
                            cursor: 'pointer',
                            border: thumbsSwiper?.activeIndex === index ? 2 : 0,
                            borderColor: 'primary.main',
                            boxShadow: thumbsSwiper?.activeIndex === index ? 2 : 0,
                            transition: 'all 0.2s ease',
                          }}
                          onClick={() => {
                            mainSwiperRef.current?.swiper.slideTo(index);
                          }}
                        >
                          {!imagesLoaded[`thumb-${index}`] && (
                            <Skeleton
                              variant="rectangular"
                              width="100%"
                              height="100%"
                              animation="wave"
                            />
                          )}
                          <CardMedia
                            component="img"
                            image={`https://photos.hotelbeds.com/giata/small/${img.path}`}
                            alt={`Thumbnail ${index + 1} of ${hotel.name}`}
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: imagesLoaded[`thumb-${index}`] ? 'block' : 'none',
                            }}
                            onLoad={() => handleImageLoad(`thumb-${index}`)}
                            loading="lazy"
                          />
                        </Card>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </Box>
              )}
            </>
          ) : (
            <PlaceholderImage height={450} hotel={hotel} />
          )}
        </Card>
      </Grid>

      {/* Fullscreen Gallery Modal */}
      <Dialog
        open={openGallery}
        onClose={handleCloseGallery}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(0,0,0,0.9)',
            boxShadow: 'none',
            maxHeight: '90vh',
            width: '90vw',
          },
        }}
      >
        <Box sx={{ position: 'relative', width: '100%', height: '80vh' }}>
          <IconButton
            onClick={handleCloseGallery}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              color: 'white',
              backgroundColor: 'rgba(255,255,255,0.1)',
              zIndex: 10,
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.2)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
          
          <Swiper
            modules={[Navigation, Zoom, Keyboard, Mousewheel]}
            navigation
            zoom={true}
            keyboard={true}
            mousewheel={true}
            initialSlide={selectedImageIndex}
            style={{
              width: '100%',
              height: '100%',
              '--swiper-navigation-color': '#fff',
            }}
          >
            {hotel.images?.map((img, index) => (
              <SwiperSlide key={img.path}>
                <div className="swiper-zoom-container">
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      width: '100%',
                      height: '100%',
                    }}
                  >
                    <img
                      src={`https://photos.hotelbeds.com/giata/bigger/${img.path}`}
                      alt={`View ${index + 1} of ${hotel.name}`}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                      }}
                      loading="eager" // Load immediately in gallery mode
                    />
                  </Box>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          
          <Box sx={{
            position: 'absolute',
            bottom: 24,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 10,
          }}>
            <Chip
              label={`${selectedImageIndex + 1} / ${hotel.images.length}`}
              sx={{
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 500,
                backdropFilter: 'blur(4px)',
              }}
            />
          </Box>
        </Box>
      </Dialog>
    </Grid>
  );
};

const PlaceholderImage = ({
  height,
  hotel,
}: {
  height: number;
  hotel: EnrichedApiHotel;
}) => (
  <Box
    sx={{
      height,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      bgcolor: 'grey.50',
      border: '2px dashed',
      borderColor: 'divider',
      gap: 2,
    }}
  >
    <FullscreenIcon sx={{ fontSize: 48, color: 'grey.400' }} />
    <Typography variant="body1" color="text.secondary" align="center">
      {hotel.name} images coming soon
    </Typography>
  </Box>
);

export default HotelMedia;
