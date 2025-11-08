import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography, Stack, Skeleton, Card, useMediaQuery, useTheme } from '@mui/material';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';
import { getRoomAvailability } from '../../api/hotelApi';
import { RoomAvailabilityDto } from '../../types/RoomAvailabilityDto';
import { RoomOccupancyConfig } from '../../types/general';
import { RoomHeader } from './RoomAvailability/RoomHeader';
import { RoomCard } from './RoomAvailability/RoomCard';
import { motion } from 'framer-motion';

interface RoomAvailabilityProps {
  hid: number;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
  onBook?: (hash: string, roomName: string, price: string) => void;
}

export const RoomAvailability: React.FC<RoomAvailabilityProps> = ({ hid, checkIn, checkOut, guests, onBook }) => {
  const [roomsData, setRoomsData] = useState<RoomAvailabilityDto | null>(null);
  const [loading, setLoading] = useState(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const lightboxRef = useRef<PhotoSwipeLightbox | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hid || !checkIn || !checkOut) return;

    let abort = false;
    setLoading(true);

    getRoomAvailability({ hid, checkin: checkIn, checkout: checkOut, guests })
      .then(data => {
        if (abort) return;
        setRoomsData(data);
      })
      .catch(err => console.error('Failed to fetch room availability:', err))
      .finally(() => !abort && setLoading(false));

    return () => {
      abort = true;
    };
  }, [hid, checkIn, checkOut, guests]);

  // Initialize PhotoSwipe
  useEffect(() => {
    if (!galleryRef.current || !roomsData?.roomsAvailable) return;

    lightboxRef.current = new PhotoSwipeLightbox({
      gallery: galleryRef.current,
      children: 'a',
      pswpModule: () => import('photoswipe'),
      padding: { top: 50, bottom: 50, left: 50, right: 50 },
      bgOpacity: 0.96,
      loop: true,
      zoom: true,
      showHideAnimationType: 'fade',
    });

    lightboxRef.current.init();

    return () => {
      if (lightboxRef.current) {
        lightboxRef.current.destroy();
        lightboxRef.current = null;
      }
    };
  }, [roomsData]);

  if (loading) {
    return <RoomAvailabilitySkeleton />;
  }

  if (!roomsData || !roomsData.roomsAvailable || roomsData.roomsAvailable.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <Box
          sx={{
            p: { xs: 5, md: 8 },
            textAlign: 'center',
            backgroundColor: '#fafafa',
            borderRadius: 3,
            border: '1.5px solid #e4e4e7',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: '#3f3f46',
              fontWeight: 600,
              mb: 1.5,
              fontSize: { xs: '1.125rem', md: '1.25rem' },
              letterSpacing: '-0.01em',
            }}
          >
            No rooms available
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: '#71717a',
              fontSize: '0.9375rem',
              lineHeight: 1.6,
            }}
          >
            Please try different dates or check back later
          </Typography>
        </Box>
      </motion.div>
    );
  }

  return (
    <Box sx={{ width: '100%' }} ref={galleryRef}>
      <RoomHeader roomCount={roomsData.roomsAvailable.length} />

      <Stack spacing={{ xs: 3, md: 4 }}>
        {roomsData.roomsAvailable.map((room, roomIndex) => (
          <RoomCard
            key={roomIndex}
            roomName={room.roomName}
            bathroom={room.bathroom}
            images={room.images}
            rates={room.rates}
            onBook={onBook}
            index={roomIndex}
          />
        ))}
      </Stack>
    </Box>
  );
};

const RoomAvailabilitySkeleton: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 4.5, borderBottom: '1px solid #f4f4f5', pb: 3 }}>
        <Skeleton variant="text" width={250} height={48} sx={{ mb: 1, borderRadius: 1.5, backgroundColor: '#fafafa' }} />
        <Skeleton variant="text" width={350} height={24} sx={{ borderRadius: 1, backgroundColor: '#fafafa' }} />
      </Box>
      {[1, 2, 3].map(i => (
        <Card
          key={i}
          sx={{
            mb: { xs: 3, md: 4 },
            borderRadius: { xs: 0, md: 3 },
            border: '1.5px solid #e4e4e7',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '300px 1fr' },
              gap: 0,
            }}
          >
            <Skeleton variant="rectangular" width="100%" height={isMobile ? 240 : 260} sx={{ flexShrink: 0, backgroundColor: '#fafafa' }} />
            <Box sx={{ p: { xs: 3, md: 4 } }}>
              <Skeleton variant="text" width="70%" height={36} sx={{ mb: 2.5, borderRadius: 1.5, backgroundColor: '#fafafa' }} />
              <Skeleton variant="text" width="45%" height={28} sx={{ mb: 3, borderRadius: 1.5, backgroundColor: '#fafafa' }} />
              <Skeleton variant="rectangular" width="100%" height={120} sx={{ borderRadius: 2.5, backgroundColor: '#fafafa' }} />
            </Box>
          </Box>
        </Card>
      ))}
    </Box>
  );
};

export default RoomAvailability;
