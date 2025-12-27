'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { MESSAGE_INPUT_CONFIG } from '../../lib/animations/messageInput'

interface RecordingViewProps {
  recordingDuration: number
  onCancel: () => void
  onSend: () => void
}

export const RecordingView: React.FC<RecordingViewProps> = ({
  recordingDuration,
  onCancel,
  onSend,
}) => {
  const t = useTranslations()

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Generate random heights once to avoid impure function calls during render
  // Use useState with lazy initialization to avoid calling Math.random during render
  const [waveformHeights] = useState(() => {
    return Array.from({ length: 30 }, () => Math.random() * 24 + 8)
  })

  return (
    <motion.div
      key="recording"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={MESSAGE_INPUT_CONFIG.CONTENT}
      className="w-full"
    >
      <div className="flex min-h-14 items-center gap-1 px-2 pb-2 sm:gap-1.5 sm:px-3">
        {/* Cancel Button */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: 1,
            opacity: 1,
            transition: {
              type: 'spring',
              stiffness: 300,
              damping: 25,
              delay: 0.05,
            },
          }}
        >
          <button
            type="button"
            onClick={onCancel}
            className="text-muted-foreground hover:bg-accent rounded-full p-2 transition-colors"
            aria-label={t('messageInput.cancelRecording')}
          >
            <X className="h-5 w-5" />
          </button>
        </motion.div>

        {/* Recording Waveform Indicator */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-1 items-center gap-1 overflow-hidden px-0.5 sm:gap-1.5"
        >
          {/* Responsive waveform bars - fewer on mobile */}
          {waveformHeights.map((height, i) => (
            <motion.div
              key={i}
              animate={{
                height: [8, height, 8],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.05,
                ease: 'easeInOut',
              }}
              className={`bg-destructive h-2 w-[3px] rounded-full ${i >= 10 ? 'xs:block hidden' : ''} ${i >= 15 ? 'hidden sm:block' : ''} md:block`}
            />
          ))}
          <span className="text-muted-foreground ml-0.5 min-w-[35px] shrink-0 text-xs sm:ml-1 sm:min-w-[40px] sm:text-sm">
            {formatDuration(recordingDuration)}
          </span>
        </motion.div>

        {/* Send Button */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: 1,
            opacity: 1,
            transition: {
              type: 'spring',
              stiffness: 300,
              damping: 25,
              delay: 0.05,
            },
          }}
        >
          <button
            type="button"
            onClick={onSend}
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full p-2 transition-colors"
            aria-label={t('messageInput.sendVoiceMessage')}
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
