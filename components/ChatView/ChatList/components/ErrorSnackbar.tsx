'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

interface ErrorSnackbarProps {
  /** Error message to display */
  message: string | null
  /** Whether the snackbar is visible */
  open: boolean
  /** Callback when the snackbar should close */
  onClose: () => void
  /** Auto-hide duration in milliseconds (default: 4000) */
  autoHideDuration?: number
}

/**
 * Error notification snackbar with auto-dismiss
 * Appears at bottom-left with slide-in animation
 */
export const ErrorSnackbar: React.FC<ErrorSnackbarProps> = ({
  message,
  open,
  onClose,
  autoHideDuration = 4000,
}) => {
  // Auto-hide after specified duration
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        onClose()
      }, autoHideDuration)
      return () => clearTimeout(timer)
    }
  }, [open, autoHideDuration, onClose])

  if (!open || !message) return null

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 fixed bottom-6 left-6 z-50">
      <Alert variant="destructive" className="max-w-md pr-10 shadow-lg">
        <AlertDescription className="text-sm">{message}</AlertDescription>
        <button
          type="button"
          onClick={onClose}
          className="hover:bg-accent absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 opacity-70 transition-opacity hover:opacity-100"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </Alert>
    </div>
  )
}
