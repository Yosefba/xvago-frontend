import React, { useState, useEffect } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';
import { HotelDto } from '../../types/searchResultDto';

interface HotelImageGalleryProps {
  hotel: HotelDto;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}
const HotelImageGallery = ({ hotel, isFavorite, onToggleFavorite }: HotelImageGalleryProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageCount = hotel.images?.length || 0;

  useEffect(() => {
    if (imageCount <= 1) return;

    const lightbox = new PhotoSwipeLightbox({
      gallery: `#gallery-${hotel.id}`,
      children: 'a',
      pswpModule: () => import('photoswipe'),
    });

    lightbox.init();

    return () => {
      lightbox.destroy();
    };
  }, [hotel.id, imageCount]);

  const nextImage = (e: any) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev + 1) % imageCount);
  };

  const prevImage = (e: any) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev - 1 + imageCount) % imageCount);
  };

  const toggleFavorite = (e: any) => {
    e.stopPropagation();
    onToggleFavorite?.();
  };

  if (!hotel.images || imageCount === 0) {
    return null;
  }

  return (
    <Box
      id={`gallery-${hotel.id}`}
      sx={{
        position: 'relative',
        width: { xs: '100%', md: 320 },
        height: { xs: 250, md: 'auto' },
        overflow: 'hidden',
        borderRadius: 5,
      }}
    >
      <img
        src={hotel.images[currentImageIndex].replace('{size}', 'x500')}
        alt={hotel.name}
        loading="lazy"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      />

      <IconButton
        onClick={toggleFavorite}
        sx={{
          position: 'absolute',
          top: 12,
          left: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          '&:hover': {
            backgroundColor: 'white',
            transform: 'scale(1.1)',
          },
          width: 36,
          height: 36,
          transition: 'all 0.2s ease',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          zIndex: 1,
        }}
      >
        <Heart size={20} fill={isFavorite ? '#FF6B6B' : 'none'} color={isFavorite ? '#FF6B6B' : '#333'} />
      </IconButton>

      {imageCount > 1 && (
        <>
          <IconButton
            onClick={prevImage}
            sx={{
              position: 'absolute',
              left: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(8px)',
              '&:hover': {
                backgroundColor: 'white',
                transform: 'translateY(-50%) scale(1.1)',
              },
              width: 32,
              height: 32,
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              zIndex: 1,
            }}
          >
            <ChevronLeft size={20} />
          </IconButton>
          <IconButton
            onClick={nextImage}
            sx={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(8px)',
              '&:hover': {
                backgroundColor: 'white',
                transform: 'translateY(-50%) scale(1.1)',
              },
              width: 32,
              height: 32,
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              zIndex: 1,
            }}
          >
            <ChevronRight size={20} />
          </IconButton>
          <Typography
            sx={{
              position: 'absolute',
              bottom: 12,
              right: 12,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(8px)',
              color: 'white',
              padding: '4px 10px',
              borderRadius: 2,
              fontSize: '0.75rem',
              fontWeight: 600,
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              zIndex: 1,
            }}
          >
            {currentImageIndex + 1} / {imageCount}
          </Typography>
        </>
      )}
    </Box>
  );
};

export default HotelImageGallery;
