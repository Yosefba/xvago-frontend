'use client'

import React from 'react'
import { Bath } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface RoomInfoProps {
  roomName: string
  bathroom?: string
  showRoomAmenities?: Array<{ value: string; name: string }>
}

export const RoomInfo: React.FC<RoomInfoProps> = React.memo(
  ({ roomName, bathroom, showRoomAmenities }) => {
    const hasAmenities = showRoomAmenities && showRoomAmenities.length > 0
    const hasBathroom = !!bathroom

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <div className="mb-5 md:mb-6">
          <h3
            className={cn(
              'text-foreground leading-tight font-semibold tracking-[-0.02em]',
              'text-xl md:text-[1.375rem]',
              (hasBathroom || hasAmenities) && 'mb-4'
            )}
          >
            {roomName}
          </h3>

          {bathroom && (
            <motion.div
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <div
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2',
                  'border-border bg-card rounded-xl border',
                  'shadow-sm',
                  hasAmenities && 'mb-4'
                )}
              >
                <Bath size={16} className="text-muted-foreground" style={{ strokeWidth: 1.75 }} />
                <span className="text-muted-foreground text-sm font-medium tracking-[-0.005em]">
                  {bathroom}
                </span>
              </div>
            </motion.div>
          )}

          {hasAmenities && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <div className="flex flex-wrap gap-2">
                {showRoomAmenities.map((amenity, index) => (
                  <motion.div
                    key={amenity.value}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.3 + index * 0.05,
                      ease: [0.22, 0.61, 0.36, 1],
                    }}
                  >
                    <div className="border-border bg-card inline-flex items-center rounded-xl border px-4 py-2 shadow-sm">
                      <span className="text-muted-foreground text-sm font-medium tracking-[-0.005em]">
                        {amenity.name}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    )
  }
)

RoomInfo.displayName = 'RoomInfo'
