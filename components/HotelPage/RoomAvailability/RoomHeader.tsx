import React from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'

interface RoomHeaderProps {
  roomCount: number
}

export const RoomHeader: React.FC<RoomHeaderProps> = React.memo(({ roomCount }) => {
  const t = useTranslations('hotel.rooms.header')
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <div className="border-border mb-3 px-4 pb-5 md:mb-9 md:px-0 md:pb-6">
        <div className="mb-1 flex items-center gap-3">
          <h2 className="text-foreground text-2xl leading-tight font-semibold tracking-tight md:text-3xl">
            {t('title')}
          </h2>
          <div className="bg-muted border-border rounded-xl border px-4 py-1.5">
            <span className="text-muted-foreground text-[0.8125rem] font-semibold tracking-wide">
              {t('count', { count: roomCount }).toUpperCase()}
            </span>
          </div>
        </div>
        <p className="text-muted-foreground text-[0.9375rem] leading-relaxed font-normal">
          {t('subtitle')}
        </p>
      </div>
    </motion.div>
  )
})

RoomHeader.displayName = 'RoomHeader'
