'use client'

import { useSyncExternalStore } from 'react'

/**
 * Hook to detect user's motion preference
 * Returns true if user prefers reduced motion (accessibility)
 */
export function useReducedMotion(): boolean {
  const subscribe = (onStoreChange: () => void) => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    mediaQuery.addEventListener('change', onStoreChange)
    return () => mediaQuery.removeEventListener('change', onStoreChange)
  }

  const getSnapshot = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
