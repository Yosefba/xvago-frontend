'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Box, IconButton } from '@mui/material';
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import { HotelDto } from '@/types/searchResultDto';

interface HotelImageGalleryProps {
  hotel: HotelDto;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const HotelImageGallery = React.memo(({ hotel, isFavorite, onToggleFavorite }: HotelImageGalleryProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    skipSnaps: false,
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const imageCount = hotel.images?.length || 0;
  const images = useMemo(() => hotel.images || [], [hotel.images]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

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

  const scrollPrev = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    emblaApi?.scrollTo(index);
  }, [emblaApi]);

  const toggleFavorite = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.();
  }, [onToggleFavorite]);

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  if (!images.length) {
    return null;
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: { xs: '100%', md: 320 },
        height: { xs: 250, md: 'auto' },
        overflow: 'hidden',
        borderRadius: 5,
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={emblaRef} style={{ overflow: 'hidden', height: '100%' }}>
        <div style={{ display: 'flex', height: '100%' }}>
          {images.map((image, index) => (
            <div
              key={index}
              style={{
                flex: '0 0 100%',
                minWidth: 0,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <img
                src={image.replace('{size}', 'x500')}
                alt={`${hotel.name} - Image ${index + 1}`}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          ))}
        </div>
      </div>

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
          zIndex: 2,
        }}
      >
        <Heart size={20} fill={isFavorite ? '#FF6B6B' : 'none'} color={isFavorite ? '#FF6B6B' : '#333'} />
      </IconButton>

      {imageCount > 1 && (
        <>
          <IconButton
            onClick={scrollPrev}
            sx={{
              position: 'absolute',
              left: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(8px)',
              opacity: { xs: 1, md: isHovered ? 1 : 0 },
              '&:hover': {
                backgroundColor: 'white',
                transform: 'translateY(-50%) scale(1.1)',
              },
              width: 32,
              height: 32,
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              zIndex: 2,
            }}
          >
            <ChevronLeft size={20} />
          </IconButton>
          <IconButton
            onClick={scrollNext}
            sx={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(8px)',
              opacity: { xs: 1, md: isHovered ? 1 : 0 },
              '&:hover': {
                backgroundColor: 'white',
                transform: 'translateY(-50%) scale(1.1)',
              },
              width: 32,
              height: 32,
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              zIndex: 2,
            }}
          >
            <ChevronRight size={20} />
          </IconButton>

          <Box
            sx={{
              position: 'absolute',
              bottom: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 1,
              zIndex: 2,
            }}
          >
            {images.map((_, index) => (
              <Box
                key={index}
                onClick={scrollTo(index)}
                sx={{
                  width: selectedIndex === index ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: selectedIndex === index
                    ? 'rgba(255, 255, 255, 0.95)'
                    : 'rgba(255, 255, 255, 0.5)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  },
                }}
              />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
});

HotelImageGallery.displayName = 'HotelImageGallery';

export default HotelImageGallery;
