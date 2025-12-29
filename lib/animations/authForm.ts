/**
 * Auth Form Animation Configuration
 * Centralized constants for smooth step transitions
 */

export const AUTH_FORM_CONFIG = {
  // Slide transition for step changes
  SLIDE: {
    type: 'tween' as const,
    duration: 0.3,
    ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
  },

  // Content fade for inner elements
  CONTENT: {
    type: 'tween' as const,
    duration: 0.2,
    ease: 'easeOut' as const,
  },

  // CSS easing fallback
  CSS_EASING: 'cubic-bezier(0.32, 0.72, 0, 1)',
  CSS_DURATION: '300ms',

  // Accessibility: near-instant for reduced motion preference
  REDUCED_MOTION: {
    type: 'tween' as const,
    duration: 0.01,
  },
} as const

// Slide variants for AnimatePresence
export const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? '-100%' : '100%',
    opacity: 0,
  }),
}
