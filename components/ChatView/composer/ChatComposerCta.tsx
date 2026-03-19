'use client'

import type { RefObject } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, MessageCirclePlus } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const CTA_COLLAPSED_SIZE_PX = 36
const CTA_EXPANDED_RADIUS_PX = 16
const CTA_EXPANDED_PADDING_X_PX = 8

const CTA_MORPH_TRANSITION = {
  type: 'tween' as const,
  duration: 0.2,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
}

const CTA_CONTENT_TRANSITION = {
  type: 'tween' as const,
  duration: 0.16,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
}

const CTA_WRAPPER_TRANSITION = {
  type: 'tween' as const,
  duration: 0.18,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
}

interface ChatComposerCtaProps {
  ctaLabel: string
  expandedWidth: number
  isNearBottom: boolean
  measureRef: RefObject<HTMLSpanElement | null>
  newChatLabel: string
  onClick: () => void
}

export function ChatComposerCta({
  ctaLabel,
  expandedWidth,
  isNearBottom,
  measureRef,
  newChatLabel,
  onClick,
}: ChatComposerCtaProps) {
  const targetWidth = isNearBottom ? expandedWidth : CTA_COLLAPSED_SIZE_PX

  return (
    <motion.div
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0.9 }}
      transition={CTA_WRAPPER_TRANSITION}
      className="mb-2 flex justify-center"
    >
      <span className="pointer-events-none invisible absolute -z-10">
        <span ref={measureRef} className="inline-flex items-center text-sm font-medium">
          <MessageCirclePlus className="mr-1 h-4 w-4" />
          {newChatLabel}
        </span>
      </span>

      <motion.button
        type="button"
        onClick={onClick}
        aria-label={ctaLabel}
        animate={{
          width: targetWidth,
          borderRadius: isNearBottom ? CTA_EXPANDED_RADIUS_PX : CTA_COLLAPSED_SIZE_PX,
          paddingLeft: isNearBottom ? CTA_EXPANDED_PADDING_X_PX : 0,
          paddingRight: isNearBottom ? CTA_EXPANDED_PADDING_X_PX : 0,
        }}
        transition={CTA_MORPH_TRANSITION}
        className={cn(
          buttonVariants({ variant: 'secondary', size: 'sm' }),
          'hover:bg-muted h-9 overflow-hidden border-none font-medium shadow-xs'
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isNearBottom ? (
            <motion.span
              key="cta-new-chat"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={CTA_CONTENT_TRANSITION}
              className="flex items-center justify-center whitespace-nowrap"
            >
              <MessageCirclePlus className="mr-1 h-4 w-4" />
              {newChatLabel}
            </motion.span>
          ) : (
            <motion.span
              key="cta-scroll-down"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={CTA_CONTENT_TRANSITION}
              className="flex items-center justify-center"
            >
              <ArrowDown className="h-4 w-4" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  )
}
