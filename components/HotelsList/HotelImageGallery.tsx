'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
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

    // Defer initial onSelect call to avoid synchronous setState in effect
    requestAnimationFrame(() => {
      onSelect();
    });
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);

    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      emblaApi?.scrollPrev();
    },
    [emblaApi],
  );

  const scrollNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      emblaApi?.scrollNext();
    },
    [emblaApi],
  );

  const scrollTo = useCallback(
    (index: number) => (e: React.MouseEvent) => {
      e.stopPropagation();
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  const toggleFavorite = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onToggleFavorite?.();
    },
    [onToggleFavorite],
  );

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  if (!images.length) {
    return null;
  }

  return (
    <div
      className="relative w-full md:w-80 h-[250px] md:h-auto overflow-hidden rounded-[20px]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={emblaRef} className="overflow-hidden h-full">
        <div className="flex h-full">
          {images.map((image, index) => (
            <div key={index} className="flex-[0_0_100%] min-w-0 relative overflow-hidden">
              <img
                src={image.replace('{size}', 'x500')}
                alt={`${hotel.name} - Image ${index + 1}`}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={toggleFavorite}
        className="absolute top-3 left-3 bg-background/80 backdrop-blur-sm hover:bg-background hover:scale-110 w-9 h-9 transition-all duration-100 shadow-sm z-[2] rounded-full"
      >
        <Heart fill={isFavorite ? 'currentColor' : 'none'} className={`size-5.5 ${isFavorite ? 'text-destructive dark:text-destructive' : 'text-muted-foreground'}`} strokeWidth={1.5} />
      </Button>

      {imageCount > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={scrollPrev}
            className={`absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm hover:bg-background hover:scale-110 w-8 h-8 transition-all duration-100 shadow-sm z-[2] rounded-full ${
              isHovered ? 'opacity-100' : 'opacity-100 md:opacity-0'
            }`}
          >
            <ChevronLeft size={20} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={scrollNext}
            className={`absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm hover:bg-background hover:scale-110 w-8 h-8 transition-all duration-100 shadow-sm z-[2] rounded-full ${
              isHovered ? 'opacity-100' : 'opacity-100 md:opacity-0'
            }`}
          >
            <ChevronRight size={20} />
          </Button>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 z-[2]">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={scrollTo(index)}
                className={`h-2 rounded-full cursor-pointer transition-all duration-300 shadow-md hover:bg-foreground/95 ${
                  selectedIndex === index ? 'w-6 bg-foreground/95' : 'w-2 bg-foreground/50'
                }`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
});

HotelImageGallery.displayName = 'HotelImageGallery';

export default HotelImageGallery;
