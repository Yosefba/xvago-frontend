import React, { useState, useCallback } from 'react';
import { Box, Card, Button, Stack, Chip } from '@mui/material';
import { ChevronDown, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { RoomImage } from './RoomImage';
import { RoomInfo } from './RoomInfo';
import { RateOption } from './RateOption';
import { RateDto } from '../../../types/RoomAvailabilityDto';

interface RoomCardProps {
  roomName: string;
  bathroom?: string;
  images?: string[];
  rates: RateDto[];
  onBook?: (hash: string, roomName: string, price: string) => void;
  index: number;
}

export const RoomCard: React.FC<RoomCardProps> = React.memo(
  ({ roomName, bathroom, images, rates, onBook, index }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const hasImages = images && images.length > 0;
    const initialDisplayCount = 2;
    const visibleRates = rates.slice(0, initialDisplayCount);
    const hiddenRates = rates.slice(initialDisplayCount);
    const hasMoreRates = rates.length > initialDisplayCount;

    const toggleExpansion = useCallback(() => {
      setIsExpanded(prev => !prev);
    }, []);

    const handleBookRate = useCallback(
      (rateIndex: number) => {
        if (!onBook) return;
        const rate = rates[rateIndex];
        onBook(rate.hash, roomName, rate.net);
      },
      [rates, roomName, onBook],
    );

    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <Card
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          sx={{
            position: 'relative',
            borderRadius: { xs: 0, md: 4 },
            border: '1px solid divider',
            backgroundColor: '#ffffff',
            boxShadow: 1,
            transition: 'all 0.35s cubic-bezier(0.22, 0.61, 0.36, 1)',
            overflow: 'hidden',
            p: { xs: 0, md: 2 },
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: hasImages ? '320px 1fr' : '1fr' },
              gap: 0,
            }}
          >
            {/* Image Gallery */}
            {hasImages && <RoomImage images={images} roomName={roomName} />}

            {/* Room Content */}
            <Box sx={{ px: { xs: 2, md: 3 }, py: { xs: 3, md: 1 } }}>
              {/* Header with multiple rates badge */}
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 0.5 }}>
                <RoomInfo roomName={roomName} bathroom={bathroom} />

                {rates.length > 1 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                  >
                    <Chip
                      icon={<Layers size={14} style={{ color: '#6366f1' }} />}
                      label={`${rates.length} options`}
                      size="small"
                      sx={{
                        backgroundColor: '#eef2ff',
                        border: '1px solid #c7d2fe',
                        color: '#4338ca',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        height: 28,
                        '& .MuiChip-label': {
                          px: 1.5,
                        },
                      }}
                    />
                  </motion.div>
                )}
              </Box>

              {/* Always visible rates (first 2) */}
              <Stack spacing={2} sx={{ mt: 2 }}>
                {visibleRates.map((rate, rateIndex) => (
                  <motion.div
                    key={rateIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 + rateIndex * 0.08 }}
                  >
                    <RateOption
                      bedding={rate.bedding}
                      meal={rate.meal}
                      allotment={rate.allotment}
                      freeCancellation={rate.freeCancellation}
                      cancellationPolicy={rate.cancellationPolicy}
                      price={rate.net}
                      onBook={() => handleBookRate(rateIndex)}
                      isDisabled={!onBook}
                      index={rateIndex}
                    />
                  </motion.div>
                ))}
              </Stack>

              {/* Expanded additional rates */}
              <AnimatePresence>
                {isExpanded && hiddenRates.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
                    style={{ overflow: 'hidden' }}
                  >
                    <Stack spacing={2} sx={{ mt: 2 }}>
                      {hiddenRates.map((rate, index) => {
                        const rateIndex = initialDisplayCount + index;
                        return (
                          <motion.div
                            key={rateIndex}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                          >
                            <RateOption
                              bedding={rate.bedding}
                              meal={rate.meal}
                              allotment={rate.allotment}
                              freeCancellation={rate.freeCancellation}
                              cancellationPolicy={rate.cancellationPolicy}
                              price={rate.net}
                              onBook={() => handleBookRate(rateIndex)}
                              isDisabled={!onBook}
                              index={rateIndex}
                            />
                          </motion.div>
                        );
                      })}
                    </Stack>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Show More Rates Button */}
              {hasMoreRates && (
                <Box sx={{ mt: 3 }}>
                  <Box
                    sx={{
                      height: '1px',
                      background: 'linear-gradient(90deg, transparent 0%, #e4e4e7 20%, #e4e4e7 80%, transparent 100%)',
                      mb: 3,
                    }}
                  />
                  <Button
                    onClick={toggleExpansion}
                    fullWidth
                    endIcon={
                      <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}>
                        <ChevronDown size={18} strokeWidth={2.5} />
                      </motion.div>
                    }
                    sx={{
                      color: '#3f3f46',
                      fontWeight: 600,
                      fontSize: '0.9375rem',
                      textTransform: 'none',
                      px: 3,
                      py: 1.5,
                      borderRadius: 2,
                      backgroundColor: '#fafafa',
                      border: '1px solid #e4e4e7',
                      letterSpacing: '-0.01em',
                      transition: 'all 0.25s cubic-bezier(0.22, 0.61, 0.36, 1)',
                      '&:hover': {
                        backgroundColor: '#f4f4f5',
                        borderColor: '#d4d4d8',
                        color: '#18181b',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                      },
                      '&:active': {
                        transform: 'translateY(0)',
                      },
                    }}
                  >
                    {isExpanded ? 'Show less' : `View ${hiddenRates.length} more ${hiddenRates.length === 1 ? 'option' : 'options'}`}
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
        </Card>
      </motion.div>
    );
  },
  // Custom comparison: prevent unnecessary re-renders
  (prevProps, nextProps) => {
    return (
      prevProps.roomName === nextProps.roomName &&
      prevProps.bathroom === nextProps.bathroom &&
      prevProps.images === nextProps.images &&
      prevProps.rates === nextProps.rates &&
      prevProps.onBook === nextProps.onBook &&
      prevProps.index === nextProps.index
    );
  },
);

RoomCard.displayName = 'RoomCard';
