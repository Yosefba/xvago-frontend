import { useSyncExternalStore } from 'react'

const MOBILE_BREAKPOINT = 768

/**
 * Hook to detect if the viewport is mobile-sized.
 * Uses useSyncExternalStore for proper SSR/hydration handling.
 *
 * @returns {boolean} True if viewport width is less than 768px, false otherwise.
 * During SSR, returns false (assumes desktop for initial render).
 */
export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )
}

function subscribe(callback: () => void) {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getSnapshot() {
  return window.innerWidth < MOBILE_BREAKPOINT
}

function getServerSnapshot() {
  // During SSR, assume desktop to match initial client render
  // Components should use CSS media queries for true responsive behavior
  return false
}
