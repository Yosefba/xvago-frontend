/**
 * SearchWidget Animation Configuration
 * Centralized constants for smooth, unified search widget animations
 */

export const SEARCH_WIDGET_CONFIG = {
  // Tab pill sliding animation
  PILL: {
    type: 'tween' as const,
    duration: 0.3,
    ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
  },

  // Dropdown panel enter/exit
  DROPDOWN: {
    type: 'tween' as const,
    duration: 0.2,
    ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
  },

  // Content fade transitions within panels
  CONTENT: {
    type: 'tween' as const,
    duration: 0.15,
    ease: 'easeOut' as const,
  },

  // CSS fallbacks for non-motion contexts
  CSS_EASING: 'cubic-bezier(0.32, 0.72, 0, 1)',
  CSS_EASING_PILL: 'cubic-bezier(0.45, 0, 0.55, 1)',
  CSS_DURATION_PILL: '300ms',
  CSS_DURATION: '300ms',
  CSS_DURATION_FAST: '200ms',

  // Accessibility: near-instant for reduced motion preference
  REDUCED_MOTION: {
    type: 'tween' as const,
    duration: 0.01,
  },
} as const
