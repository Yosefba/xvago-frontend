/**
 * MessageInput Animation Configuration
 * Centralized constants for smooth, unified message input animations
 */

export const MESSAGE_INPUT_CONFIG = {
  // Container layout animation (position transitions)
  CONTAINER: {
    type: 'spring' as const,
    damping: 30,
    stiffness: 500,
    mass: 1,
  },

  // Content fade/slide animations
  CONTENT: {
    type: 'tween' as const,
    duration: 0.2,
    ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
  },

  // Button scale animations
  BUTTON: {
    duration: 0.15,
  },

  // Suggestion pill animations
  SUGGESTION: {
    type: 'tween' as const,
    duration: 0.2,
    ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
  },

  // Recording waveform animation
  WAVEFORM: {
    duration: 0.5,
    ease: 'easeInOut' as const,
  },

  // Keyboard transition (faster for responsiveness on mobile)
  KEYBOARD: {
    type: 'spring' as const,
    damping: 28,
    stiffness: 300,
    mass: 0.8,
  },

  // Debounce timing for keyboard detection
  KEYBOARD_DEBOUNCE_MS: 50,

  // CSS fallbacks for non-motion contexts
  CSS_EASING: 'cubic-bezier(0.32, 0.72, 0, 1)',
  CSS_DURATION: '200ms',

  // Accessibility: near-instant for reduced motion preference
  REDUCED_MOTION: {
    type: 'tween' as const,
    duration: 0.01,
  },
} as const
