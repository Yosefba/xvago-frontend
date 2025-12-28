'use client'

import { useState, useEffect, useCallback } from 'react'

interface KeyboardState {
  keyboardHeight: number
  isKeyboardOpen: boolean
  viewportHeight: number
}

export function useKeyboardHeight(): KeyboardState {
  const [state, setState] = useState<KeyboardState>({
    keyboardHeight: 0,
    isKeyboardOpen: false,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 0,
  })

  const updateKeyboardHeight = useCallback(() => {
    if (typeof window === 'undefined') return

    const visualViewport = window.visualViewport
    if (!visualViewport) return

    const windowHeight = window.innerHeight
    const viewportHeight = visualViewport.height
    const keyboardHeight = Math.max(0, windowHeight - viewportHeight)

    // Keyboard "open" if height > 150px (threshold for soft keyboards)
    const isKeyboardOpen = keyboardHeight > 150

    setState({ keyboardHeight, isKeyboardOpen, viewportHeight })
  }, [])

  useEffect(() => {
    const visualViewport = window.visualViewport
    if (!visualViewport) return

    let timeoutId: ReturnType<typeof setTimeout>
    const debouncedUpdate = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(updateKeyboardHeight, 50)
    }

    visualViewport.addEventListener('resize', debouncedUpdate)
    visualViewport.addEventListener('scroll', debouncedUpdate)
    updateKeyboardHeight()

    return () => {
      clearTimeout(timeoutId)
      visualViewport.removeEventListener('resize', debouncedUpdate)
      visualViewport.removeEventListener('scroll', debouncedUpdate)
    }
  }, [updateKeyboardHeight])

  return state
}
