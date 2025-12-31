/**
 * Sidebar Animation Configuration
 * Centralized constants for smooth, unified sidebar animations
 */

import { TWEEN, SPRING, CSS, REDUCED_MOTION } from './shared'

export const SIDEBAR_CONFIG = {
  // Dimensions
  EXPANDED_WIDTH: '16rem', // 256px
  COLLAPSED_WIDTH: '3.25rem', // 48px

  // Smooth tween animation with custom easing for silky transitions
  SPRING: TWEEN.STANDARD,

  // Shared config for child content animations (text, icons, etc.)
  CONTENT: TWEEN.STANDARD,

  // Alternative spring animation (more bouncy)
  SPRING_BOUNCY: SPRING.BOUNCY,

  // CSS easing fallback
  CSS_EASING: CSS.EASING,
  CSS_DURATION: CSS.DURATION_STANDARD,

  // Accessibility: near-instant for reduced motion preference
  REDUCED_MOTION,
} as const
