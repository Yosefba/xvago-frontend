import React from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'

export const RoomHeader: React.FC = React.memo(() => {
  const t = useTranslations('hotel.rooms.header')

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      className="mb-5 px-4 md:mb-7 md:px-0"
    >
      <h2 className="text-foreground text-xl font-semibold tracking-tight sm:text-2xl">
        {t('title')}
      </h2>

      <p className="text-muted-foreground mt-2 max-w-2xl text-[0.9375rem] leading-relaxed">
        {t('subtitle')}
      </p>

      <div className="border-border/70 mt-4 h-px w-full" aria-hidden="true" />
    </motion.div>
  )
})

RoomHeader.displayName = 'RoomHeader'
