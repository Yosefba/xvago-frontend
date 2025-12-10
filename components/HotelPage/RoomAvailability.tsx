import React from 'react';
import { useTranslations } from 'next-intl';
import { RoomAvailabilityDto } from '@/types/RoomAvailabilityDto';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { RoomHeader } from './RoomAvailability/RoomHeader';
import { RoomCard } from './RoomAvailability/RoomCard';
import { motion } from 'framer-motion';

interface RoomAvailabilityProps {
  roomsData: RoomAvailabilityDto | null;
  loading: boolean;
  onBook?: (hash: string, roomName: string, price: string) => void;
}

export const RoomAvailability: React.FC<RoomAvailabilityProps> = ({ roomsData, loading, onBook }) => {
  const t = useTranslations('hotel.rooms');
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
        <div className="bg-muted border-border rounded-lg border p-10 text-center md:p-16">
          <h6 className="text-foreground mb-3 text-lg font-semibold tracking-tight md:text-xl">{t('none.title')}</h6>
          <p className="text-muted-foreground text-[0.9375rem] leading-relaxed">{t('none.subtitle')}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="w-full">
      <RoomHeader roomCount={roomsData.roomsAvailable.length} />

      <div className="space-y-6 md:space-y-8">
        {roomsData.roomsAvailable.map((room, roomIndex) => (
          <div key={roomIndex}>
            <RoomCard
              roomName={room.roomName}
              bathroom={room.bathroom}
              images={room.images}
              rates={room.rates}
              showRoomAmenities={room.showRoomAmenities}
              onBook={onBook}
              index={roomIndex}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const RoomAvailabilitySkeleton: React.FC = () => {
  return (
    <div className="w-full">
      <div className="border-border mb-9 border-b pb-6">
        <Skeleton className="mb-2 h-12 w-64 rounded-xl" />
        <Skeleton className="h-6 w-[350px] rounded-lg" />
      </div>

      {[1, 2, 3].map(i => (
        <Card key={i} className="border-border mb-6 overflow-hidden rounded-none border-[1.5px] shadow-sm md:mb-8 md:rounded-2xl">
          <div className="grid grid-cols-1 gap-0 md:grid-cols-[300px_1fr]">
            <Skeleton className="h-60 w-full shrink-0 rounded-none md:h-[260px]" />
            <div className="p-6 md:p-8">
              <Skeleton className="mb-5 h-9 w-[70%] rounded-xl" />
              <Skeleton className="mb-6 h-7 w-[45%] rounded-xl" />
              <Skeleton className="h-30 w-full rounded-[10px]" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default RoomAvailability;
