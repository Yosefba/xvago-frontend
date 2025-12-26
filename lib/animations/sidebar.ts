/**
 * Sidebar Animation Configuration
 * Centralized constants for smooth, unified sidebar animations
 */

export const SIDEBAR_CONFIG = {
  // Dimensions
  EXPANDED_WIDTH: '16rem', // 256px
  COLLAPSED_WIDTH: '3rem', // 48px

  // Smooth tween animation with custom easing for silky transitions
  SPRING: {
    type: 'tween' as const,
    duration: 0.35,
    ease: [0.32, 0.72, 0, 1] as [number, number, number, number], // Custom cubic-bezier for smooth, natural feel
  },

  // Alternative spring animation (more bouncy)
  SPRING_BOUNCY: {
    type: 'spring' as const,
    stiffness: 280,
    damping: 30,
    mass: 0.8,
  },

  // CSS easing fallback
  CSS_EASING: 'cubic-bezier(0.32, 0.72, 0, 1)',
  CSS_DURATION: '350ms',

  // Accessibility: near-instant for reduced motion preference
  REDUCED_MOTION: {
    type: 'tween' as const,
    duration: 0.01,
  },
} as const
