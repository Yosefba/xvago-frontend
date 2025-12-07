'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { ChevronDown, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { RoomImage } from './RoomImage';
import { RoomInfo } from './RoomInfo';
import { RateOption } from './RateOption';
import { RateDto } from '@/types/RoomAvailabilityDto';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface RoomCardProps {
  roomName: string;
  bathroom?: string;
  images?: string[];
  rates: RateDto[];
  showRoomAmenities?: Array<{ value: string; name: string }>;
  onBook?: (hash: string, roomName: string, price: string) => void;
  index: number;
}

export const RoomCard: React.FC<RoomCardProps> = React.memo(
  ({ roomName, bathroom, images, rates, showRoomAmenities, onBook, index }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const hasImages = images && images.length > 0;
    const initialDisplayCount = 2;

    const visibleRates = useMemo(() => rates.slice(0, initialDisplayCount), [rates]);
    const hiddenRates = useMemo(() => rates.slice(initialDisplayCount), [rates]);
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
          className={cn(
            'bg-card relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)]',
            'border-border rounded-none border shadow-sm md:rounded-2xl md:p-2',
          )}
        >
          <div className={cn('grid gap-0', hasImages ? 'grid-cols-1 md:grid-cols-[320px_1fr]' : 'grid-cols-1')}>
            {/* Image Gallery */}
            {hasImages && <RoomImage images={images} roomName={roomName} />}

            {/* Room Content */}
            <div className="px-4 py-6 md:px-6 md:py-2">
              {/* Header with multiple rates badge */}
              <div className="mb-2 flex items-start justify-between">
                <RoomInfo roomName={roomName} bathroom={bathroom} showRoomAmenities={showRoomAmenities} />

                {rates.length > 1 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                  >
                    <Badge
                      variant="outline"
                      className="h-7 px-3 text-xs font-semibold"
                    >
                      <Layers size={14} />
                      {rates.length} options
                    </Badge>
                  </motion.div>
                )}
              </div>

              {/* Always visible rates (first 2) */}
              <div className="mt-4 flex flex-col gap-4">
                {visibleRates.map((rate, rateIndex) => (
                  <motion.div
                    key={`${rate.hash}-${rateIndex}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 + rateIndex * 0.08 }}
                  >
                    <RateOption
                      bedding={rate.bedding}
                      showMeal={rate.showMeal}
                      noChildMeal={rate.noChildMeal}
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
              </div>

              {/* Expanded additional rates */}
              <AnimatePresence>
                {isExpanded && hiddenRates.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 flex flex-col gap-4">
                      {hiddenRates.map((rate, index) => {
                        const rateIndex = initialDisplayCount + index;
                        return (
                          <motion.div
                            key={`${rate.hash}-${rateIndex}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                          >
                            <RateOption
                              bedding={rate.bedding}
                              showMeal={rate.showMeal}
                              noChildMeal={rate.noChildMeal}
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
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Show More Rates Button */}
              {hasMoreRates && (
                <div className="mt-6 flex justify-center">
                  <Button
                    onClick={toggleExpansion}
                    variant="outline"
                    className="border-border flex items-center gap-2 px-6 transition-all duration-200 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
                  >
                    {isExpanded ? 'Show less' : `View ${hiddenRates.length} more ${hiddenRates.length === 1 ? 'option' : 'options'}`}
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
                      className="flex items-center"
                      style={{ height: 18 }}
                    >
                      <ChevronDown size={18} strokeWidth={2.5} />
                    </motion.div>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    );
  },
  // Custom comparison: prevent unnecessary re-renders
  (prevProps, nextProps) => {
    // Compare primitive values
    if (
      prevProps.roomName !== nextProps.roomName ||
      prevProps.bathroom !== nextProps.bathroom ||
      prevProps.index !== nextProps.index ||
      prevProps.onBook !== nextProps.onBook
    ) {
      return false;
    }

    // Compare arrays length and content
    if (prevProps.images?.length !== nextProps.images?.length) {
      return false;
    }
    if (prevProps.images && nextProps.images) {
      for (let i = 0; i < prevProps.images.length; i++) {
        if (prevProps.images[i] !== nextProps.images[i]) {
          return false;
        }
      }
    }

    if (prevProps.rates.length !== nextProps.rates.length) {
      return false;
    }
    // Compare rates by hash (more reliable than object reference)
    for (let i = 0; i < prevProps.rates.length; i++) {
      if (prevProps.rates[i].hash !== nextProps.rates[i].hash) {
        return false;
      }
    }

    // Compare amenities
    if (prevProps.showRoomAmenities?.length !== nextProps.showRoomAmenities?.length) {
      return false;
    }
    if (prevProps.showRoomAmenities && nextProps.showRoomAmenities) {
      for (let i = 0; i < prevProps.showRoomAmenities.length; i++) {
        if (
          prevProps.showRoomAmenities[i].value !== nextProps.showRoomAmenities[i].value ||
          prevProps.showRoomAmenities[i].name !== nextProps.showRoomAmenities[i].name
        ) {
          return false;
        }
      }
    }

    return true;
  },
);

RoomCard.displayName = 'RoomCard';
