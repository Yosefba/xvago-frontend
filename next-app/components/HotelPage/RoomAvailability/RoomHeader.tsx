import React from 'react';
import { motion } from 'framer-motion';

interface RoomHeaderProps {
  roomCount: number;
}

export const RoomHeader: React.FC<RoomHeaderProps> = React.memo(({ roomCount }) => {
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}>
      <div className="mb-3 md:mb-9 px-4 md:px-0  border-border pb-5 md:pb-6">
        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight leading-tight">Available Rooms</h2>
          <div className="px-4 py-1.5 bg-stone-200 rounded-xl border border-border">
            <span className="text-muted-foreground font-semibold text-[0.8125rem] tracking-wide">
              {roomCount} {roomCount === 1 ? 'ROOM' : 'ROOMS'}
            </span>
          </div>
        </div>
        <p className="text-muted-foreground text-[0.9375rem] font-normal leading-relaxed">
          Compare options and select the perfect room for your stay
        </p>
      </div>
    </motion.div>
  );
});

RoomHeader.displayName = 'RoomHeader';
