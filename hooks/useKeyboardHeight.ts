'use client'

import { useSyncExternalStore } from 'react'

interface KeyboardState {
  keyboardHeight: number
  isKeyboardOpen: boolean
  viewportHeight: number
}

const SERVER_KEYBOARD_STATE: KeyboardState = {
  keyboardHeight: 0,
  isKeyboardOpen: false,
  viewportHeight: 0,
}

let cachedKeyboardState: KeyboardState = SERVER_KEYBOARD_STATE

function readKeyboardState(): KeyboardState {
  const viewportHeight = window.visualViewport?.height ?? window.innerHeight
  const keyboardHeight = Math.max(0, window.innerHeight - viewportHeight)
  const isKeyboardOpen = keyboardHeight > 150

  if (
    cachedKeyboardState.keyboardHeight === keyboardHeight &&
    cachedKeyboardState.isKeyboardOpen === isKeyboardOpen &&
    cachedKeyboardState.viewportHeight === viewportHeight
  ) {
    return cachedKeyboardState
  }

  cachedKeyboardState = { keyboardHeight, isKeyboardOpen, viewportHeight }
  return cachedKeyboardState
}

export function useKeyboardHeight(): KeyboardState {
  const subscribe = (onStoreChange: () => void) => {
    const visualViewport = window.visualViewport
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const debouncedNotify = () => {
      if (timeoutId) clearTimeout(timeoutId)
      timeoutId = setTimeout(onStoreChange, 50)
    }

    if (visualViewport) {
      visualViewport.addEventListener('resize', debouncedNotify)
      visualViewport.addEventListener('scroll', debouncedNotify)
    }
    window.addEventListener('resize', debouncedNotify)

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
      if (visualViewport) {
        visualViewport.removeEventListener('resize', debouncedNotify)
        visualViewport.removeEventListener('scroll', debouncedNotify)
      }
      window.removeEventListener('resize', debouncedNotify)
    }
  }

  const getSnapshot = (): KeyboardState => readKeyboardState()

  const getServerSnapshot = (): KeyboardState => SERVER_KEYBOARD_STATE

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
