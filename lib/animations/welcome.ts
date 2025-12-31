/**
 * Welcome Message Animation Configuration
 * Centralized constants for smooth welcome screen animations
 */

import { EASE, DURATION, TWEEN, STAGGER, REDUCED_MOTION } from './shared'

export const WELCOME_CONFIG = {
  // Container animation (fade + slide up)
  CONTAINER: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: {
      ...TWEEN.EMPHASIZED,
    },
  },

  // Header text animation
  HEADER: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      ...TWEEN.EMPHASIZED,
    },
  },

  // Section title animation
  SECTION_TITLE: {
    initial: { opacity: 0, x: -8 },
    animate: { opacity: 1, x: 0 },
    transition: {
      ...TWEEN.STANDARD,
    },
  },

  // Carousel container (stagger children)
  CAROUSEL_CONTAINER: {
    animate: {
      transition: {
        staggerChildren: STAGGER.DEFAULT,
        delayChildren: 0.1,
      },
    },
  },

  // Individual carousel item
  CAROUSEL_ITEM: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    transition: {
      ...TWEEN.EMPHASIZED,
    },
  },

  // Exit animation (faster for responsive feel)
  EXIT: {
    type: 'tween' as const,
    duration: DURATION.STANDARD,
    ease: EASE,
  },

  // Skeleton pulse timing (CSS)
  SKELETON: {
    CSS_DURATION: '1.5s',
  },

  // Reduced motion fallback
  REDUCED_MOTION,
} as const

// Helper to get staggered delay for carousel items
export const getCarouselItemDelay = (index: number): number => {
  return 0.1 + index * STAGGER.DEFAULT
}
