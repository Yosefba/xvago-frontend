import { useState, useRef, useEffect } from 'react';
import { Box, Grid, Modal, IconButton, styled } from '@mui/material';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

const ImageContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  cursor: 'pointer',
  '&:hover img': {
    transform: 'scale(1.05)',
    filter: 'brightness(1.1)',
  },
  '&:hover .overlay': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

const StyledImage = styled('img')({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.3s ease, filter 0.3s ease',
  display: 'block',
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
const ImageGallery: React.FC<{ rawImages: string[] }> = ({ rawImages }) => {
  const images = rawImages.map(img => img.replace('{size}', '640x400'));
  const [mainImage, ...gridImages] = images;
  const displayedGridImages = gridImages.slice(0, 6);
  const remainingPhotos = images.length - 7;

  const [modalOpen, setModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFullGallery, setIsFullGallery] = useState(false);
  const thumbnailRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setIsFullGallery(false);
    setModalOpen(true);
  };

  const handleOverlayClick = () => {
    setIsFullGallery(true);
    setCurrentImageIndex(6);
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
  };

  const handlePrevious = () => {
    setCurrentImageIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentImageIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowLeft') {
      handlePrevious();
    } else if (event.key === 'ArrowRight') {
      handleNext();
    } else if (event.key === 'Escape') {
      handleClose();
    }
  };

  useEffect(() => {
    if (isFullGallery && thumbnailRefs.current[currentImageIndex]) {
      thumbnailRefs.current[currentImageIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [currentImageIndex, isFullGallery]);

  return (
    <>
      <Box sx={{ maxWidth: '1400px', margin: '0 auto' }}>
        <Grid container spacing={0.5} sx={{ height: { xs: 'auto', md: 'auto' } }}>
          {/* Main Featured Image - Left Side */}
          <Grid size={{ xs: 12, md: 5 }}>
            <ImageContainer sx={{ height: { xs: '200px', md: '100%' } }} onClick={() => handleImageClick(0)}>
              <StyledImage src={mainImage} />
            </ImageContainer>
          </Grid>

          {/* Grid of 6 Images - Right Side */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Grid container spacing={0.5} sx={{ height: '100%' }}>
              {displayedGridImages.map((image, index) => (
                <Grid size={{ xs: 4 }} key={index}>
                  <ImageContainer
                    sx={{
                      height: { xs: '120px', sm: '150px', md: '220px' },
                    }}
                    onClick={() => (index === 5 && remainingPhotos > 0 ? handleOverlayClick() : handleImageClick(index + 1))}
                  >
                    <StyledImage src={image} />
                    {index === 5 && remainingPhotos > 0 && <Overlay className="overlay">+{remainingPhotos} photos</Overlay>}
                  </ImageContainer>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Box>

      {/* Full Image Modal */}
      <Modal
        open={modalOpen}
        onClose={handleClose}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          onKeyDown={handleKeyDown}
          tabIndex={0}
          sx={{
            position: 'relative',
            width: '90vw',
            height: '90vh',
            outline: 'none',
          }}
        >
          {/* Close Button */}
          <IconButton
            onClick={handleClose}
            sx={{
              position: 'absolute',
              top: 20,
              right: 20,
              zIndex: 10,
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              color: 'white',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
              },
            }}
          >
            <X size={24} />
          </IconButton>

          {/* Previous Button */}
          <IconButton
            onClick={handlePrevious}
            sx={{
              position: 'absolute',
              left: 20,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              color: 'white',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
              },
            }}
          >
            <ChevronLeft size={32} />
          </IconButton>

          {/* Next Button */}
          <IconButton
            onClick={handleNext}
            sx={{
              position: 'absolute',
              right: 20,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              color: 'white',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
              },
            }}
          >
            <ChevronRight size={32} />
          </IconButton>

          {/* Main Image Display */}
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              borderRadius: '8px',
            }}
          >
            <img
              src={images[currentImageIndex].replace('640x400', '1920x')}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
              }}
            />
          </Box>

          {/* Image Counter */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 20,
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            {currentImageIndex + 1} / {images.length}
          </Box>

          {/* Thumbnail Strip for Full Gallery Mode */}
          {isFullGallery && (
            <Box
              sx={{
                position: 'absolute',
                bottom: 60,
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: 1,
                maxWidth: '80%',
                overflowX: 'auto',
                padding: '10px',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                borderRadius: '8px',
                '&::-webkit-scrollbar': {
                  height: '6px',
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  borderRadius: '3px',
                },
              }}
            >
              {images.map((image, index) => (
                <Box
                  key={index}
                  ref={el => (thumbnailRefs.current[index] = el as any)}
                  onClick={() => setCurrentImageIndex(index)}
                  sx={{
                    width: '60px',
                    height: '60px',
                    flexShrink: 0,
                    cursor: 'pointer',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    border: currentImageIndex === index ? '2px solid white' : '2px solid transparent',
                    opacity: currentImageIndex === index ? 1 : 0.6,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      opacity: 1,
                    },
                  }}
                >
                  <img
                    src={image}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Modal>
    </>
  );
};

export default ImageGallery;
