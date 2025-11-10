import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { Camera, ZoomIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PhotoSwipeLightbox from 'photoswipe/lightbox';

interface RoomImageProps {
  images: string[];
  roomName: string;
}

// PhotoSwipe config (constant, never changes)
const PHOTOSWIPE_CONFIG = {
  children: 'a' as const,
  pswpModule: () => import('photoswipe'),
  padding: { top: 50, bottom: 50, left: 50, right: 50 },
  bgOpacity: 0.96,
  loop: true,
  zoom: true,
  showHideAnimationType: 'fade' as const,
};

export const RoomImage: React.FC<RoomImageProps> = React.memo(
  ({ images, roomName }) => {
    const [isHovered, setIsHovered] = useState(false);
    const galleryRef = useRef<HTMLDivElement>(null);
    const lightboxRef = useRef<PhotoSwipeLightbox | null>(null);

    // Memoize event handlers
    const handleMouseEnter = useCallback(() => setIsHovered(true), []);
    const handleMouseLeave = useCallback(() => setIsHovered(false), []);
    const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
      e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>';
    }, []);

    // Memoize additional images list
    const additionalImages = useMemo(() => images.slice(1), [images]);

    // Initialize PhotoSwipe for this room only
    useEffect(() => {
      if (!galleryRef.current) return;

      lightboxRef.current = new PhotoSwipeLightbox({
        gallery: galleryRef.current,
        ...PHOTOSWIPE_CONFIG,
      });

      lightboxRef.current.init();

      return () => {
        if (lightboxRef.current) {
          lightboxRef.current.destroy();
          lightboxRef.current = null;
        }
      };
    }, []);

    if (!images || images.length === 0) {
      return null;
    }

  return (
    <Box
      ref={galleryRef}
      sx={{
        position: 'relative',
        width: '100%',
        height: { xs: 240, md: 260 },
        overflow: 'hidden',
        backgroundColor: '#fafafa',
        cursor: 'zoom-in',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
        style={{ width: '100%', height: '100%' }}
      >
        <a
          href={images[0]?.replace('{size}', '1920x1080')}
          data-pswp-width="1920"
          data-pswp-height="1080"
          rel="noreferrer"
          style={{ display: 'block', width: '100%', height: '100%' }}
        >
          <Box
            component="img"
            src={images[0]?.replace('{size}', 'x500')}
            alt={roomName}
            loading="lazy"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1)',
              transform: isHovered ? 'scale(1.06)' : 'scale(1)',
              filter: isHovered ? 'brightness(0.95)' : 'brightness(1)',
            }}
            onError={handleImageError}
          />
        </a>
      </motion.div>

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

      {/* Zoom Icon - appears on hover */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 56,
                height: 56,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderRadius: '50%',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
              }}
            >
              <ZoomIn size={24} style={{ color: '#18181b' }} />
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Count Badge */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <Box
          sx={{
            position: 'absolute',
            bottom: 14,
            right: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(12px)',
            borderRadius: 2,
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            zIndex: 2,
            transition: 'all 0.25s cubic-bezier(0.22, 0.61, 0.36, 1)',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 1)',
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
            },
          }}
        >
          <Camera size={15} style={{ color: '#3f3f46', strokeWidth: 2 }} />
          <Typography
            sx={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#18181b',
              letterSpacing: '-0.01em',
            }}
          >
            {images.length}
          </Typography>
        </Box>
      </motion.div>

      {/* Hidden images for PhotoSwipe */}
      {additionalImages.map((img, idx) => (
        <a
          key={idx}
          href={img.replace('{size}', '1920x1080')}
          data-pswp-width="1920"
          data-pswp-height="1080"
          rel="noreferrer"
          style={{ display: 'none' }}
        >
          <img src={img.replace('{size}', 'x500')} alt={`${roomName} ${idx + 2}`} />
        </a>
      ))}
    </Box>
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
