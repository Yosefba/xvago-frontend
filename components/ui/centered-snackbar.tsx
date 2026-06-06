'use client'

import { useEffect } from 'react'
import { createPortal } from 'react-dom'

interface CenteredSnackbarProps {
  message: string | null
  onClose: () => void
  duration?: number
}

export function CenteredSnackbar({ message, onClose, duration = 1600 }: CenteredSnackbarProps) {
  useEffect(() => {
    if (!message) return

    const timer = window.setTimeout(onClose, duration)
    return () => window.clearTimeout(timer)
  }, [duration, message, onClose])

  if (!message || typeof document === 'undefined') return null

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="animate-in fade-in zoom-in-95 fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-black/90 px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md"
    >
      {message}
    </div>,
    document.body
  )
}
