import { useCallback, useEffect, useRef, useState } from 'react'

interface UseCountdownOptions {
  initialSeconds?: number
  autoStart?: boolean
}

interface UseCountdownReturn {
  countdown: number
  canResend: boolean
  isRunning: boolean
  start: () => void
  reset: () => void
  stop: () => void
}

export function useCountdown(options: UseCountdownOptions = {}): UseCountdownReturn {
  const { initialSeconds = 60, autoStart = true } = options

  const [countdown, setCountdown] = useState(autoStart ? initialSeconds : 0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    clearTimer()
    setCountdown(0)
  }, [clearTimer])

  const start = useCallback(() => {
    clearTimer()
    setCountdown(initialSeconds)
  }, [initialSeconds, clearTimer])

  const reset = useCallback(() => {
    start()
  }, [start])

  useEffect(() => {
    // Only run interval if countdown is positive
    if (countdown <= 0) {
      clearTimer()
      return
    }

    intervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return clearTimer
  }, [countdown, clearTimer])

  // Derive isRunning from countdown
  const isRunning = countdown > 0

  return {
    countdown,
    canResend: countdown === 0,
    isRunning,
    start,
    reset,
    stop,
  }
}
