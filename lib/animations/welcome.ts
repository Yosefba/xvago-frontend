/**
 * Welcome Message Animation Configuration
 * Centralized constants for smooth welcome screen animations
 */

// Shared easing for consistent feel across the app
const EASE = [0.32, 0.72, 0, 1] as [number, number, number, number]

export const WELCOME_CONFIG = {
  // Container animation (fade + slide up)
  CONTAINER: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: {
      type: 'tween' as const,
      duration: 0.5,
      ease: EASE,
    },
  },

  // Header text animation
  HEADER: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      type: 'tween' as const,
      duration: 0.4,
      ease: EASE,
    },
  },

  // Section title animation
  SECTION_TITLE: {
    initial: { opacity: 0, x: -8 },
    animate: { opacity: 1, x: 0 },
    transition: {
      type: 'tween' as const,
      duration: 0.3,
      ease: EASE,
    },
  },

  // Carousel container (stagger children)
  CAROUSEL_CONTAINER: {
    animate: {
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
  },

  // Individual carousel item
  CAROUSEL_ITEM: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    transition: {
      type: 'tween' as const,
      duration: 0.4,
      ease: EASE,
    },
  },

  // Exit animation (faster for responsive feel)
  EXIT: {
    type: 'tween' as const,
    duration: 0.3,
    ease: EASE,
  },

  // Skeleton pulse timing (CSS)
  SKELETON: {
    CSS_DURATION: '1.5s',
  },

  // Reduced motion fallback
  REDUCED_MOTION: {
    type: 'tween' as const,
    duration: 0.01,
  },
} as const

// Helper to get staggered delay for carousel items
export const getCarouselItemDelay = (index: number): number => {
  return 0.1 + index * 0.08
}
