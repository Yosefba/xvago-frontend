import React from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { HOTEL_PAGE_BODY_TEXT, HOTEL_PAGE_SECTION_TITLE } from '../sectionStyles'

export const RoomHeader: React.FC = React.memo(() => {
  const t = useTranslations('hotel.rooms.header')

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      className="mb-6 sm:mb-7"
    >
      <h2 className={HOTEL_PAGE_SECTION_TITLE}>
        {t('title')}
      </h2>

      <p className={`${HOTEL_PAGE_BODY_TEXT} mt-2 max-w-2xl text-pretty`}>
        {t('subtitle')}
      </p>

      <div className="border-border/70 mt-4 h-px w-full" aria-hidden="true" />
    </motion.div>
  )
})

RoomHeader.displayName = 'RoomHeader'
