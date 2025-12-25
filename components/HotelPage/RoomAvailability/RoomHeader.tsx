import React from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

export const RoomHeader: React.FC = React.memo(() => {
  const t = useTranslations('hotel.rooms.header')
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      className="mb-3 flex flex-col items-center gap-2 px-4 pb-4 md:mb-9 md:px-0"
    >
      <div className="bg-popover-foreground text-background border-foreground inline-flex items-center gap-2 rounded-full border-2 px-3 py-2">
        <Sparkles
          className="h-5 w-5 text-indigo-400"
          strokeWidth={2.25}
          style={{
            filter: 'drop-shadow(0 0 8px var(--primary))',
          }}
        />
        <h2 className="text-base font-bold tracking-tight md:text-lg">{t('title')}</h2>
      </div>
      <p className="text-secondary-foreground text-center text-[0.9375rem] leading-relaxed font-bold">
        {t('subtitle')}
      </p>
    </motion.div>
  )
})

RoomHeader.displayName = 'RoomHeader'
