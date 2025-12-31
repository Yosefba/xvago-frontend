/**
 * Shared Animation Configuration
 * Unified constants for consistent animations across the app
 */

// Shared easing curve for consistent feel
export const EASE = [0.32, 0.72, 0, 1] as const
export type EaseType = typeof EASE

// Duration tiers for hierarchical animation timing
export const DURATION = {
  INSTANT: 0.15, // micro-interactions (buttons, hovers)
  QUICK: 0.2, // content changes (fades, suggestions)
  STANDARD: 0.3, // layout changes (sidebar, panels)
  EMPHASIZED: 0.4, // view transitions (welcome, carousel items)
} as const

// Spring configurations for physics-based animations
export const SPRING = {
  // Responsive spring - faster, for mobile keyboard and quick position changes
  RESPONSIVE: {
    type: 'spring' as const,
    damping: 28,
    stiffness: 300,
    mass: 0.8,
  },
  // Smooth spring - standard layout transitions
  SMOOTH: {
    type: 'spring' as const,
    damping: 30,
    stiffness: 500,
    mass: 1,
  },
  // Bouncy spring - more playful feel for emphasis
  BOUNCY: {
    type: 'spring' as const,
    stiffness: 280,
    damping: 30,
    mass: 0.8,
  },
} as const

// Tween presets combining duration and easing
export const TWEEN = {
  INSTANT: {
    type: 'tween' as const,
    duration: DURATION.INSTANT,
    ease: EASE,
  },
  QUICK: {
    type: 'tween' as const,
    duration: DURATION.QUICK,
    ease: EASE,
  },
  STANDARD: {
    type: 'tween' as const,
    duration: DURATION.STANDARD,
    ease: EASE,
  },
  EMPHASIZED: {
    type: 'tween' as const,
    duration: DURATION.EMPHASIZED,
    ease: EASE,
  },
} as const

// CSS equivalents for non-Framer Motion contexts
export const CSS = {
  EASING: 'cubic-bezier(0.32, 0.72, 0, 1)',
  DURATION_INSTANT: '150ms',
  DURATION_QUICK: '200ms',
  DURATION_STANDARD: '300ms',
  DURATION_EMPHASIZED: '400ms',
} as const

// Accessibility: near-instant for reduced motion preference
export const REDUCED_MOTION = {
  type: 'tween' as const,
  duration: 0.01,
} as const

// Stagger configurations for sequential animations
export const STAGGER = {
  FAST: 0.05,
  DEFAULT: 0.08,
  SLOW: 0.12,
} as const
