'use client'

import { useEffect, useRef, memo } from 'react'
import { X, ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface RecordingViewProps {
  recordingDuration: number
  onCancel: () => void
  onSend: () => void
  mediaStream: MediaStream | null
}

const AudioVisualizer = memo(({ stream }: { stream: MediaStream | null }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const contextRef = useRef<AudioContext | null>(null)
  const historyRef = useRef<number[]>([])

  useEffect(() => {
    if (!stream || !canvasRef.current) return

    const canvas = canvasRef.current
    const width = canvas.width
    const height = canvas.height

    // Styling
    const barWidth = 2
    const gap = 2
    const barCount = Math.floor(width / (barWidth + gap))

    // Initialize history buffer
    historyRef.current = new Array(barCount).fill(4) // Start with minimum height

    // Initialize AudioContext
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioContextClass()
    contextRef.current = ctx

    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.6

    const source = ctx.createMediaStreamSource(stream)
    source.connect(analyser)

    const dataArray = new Uint8Array(analyser.frequencyBinCount)

    // Get primary color
    let primaryColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--primary')
      .trim()
    if (!primaryColor) primaryColor = 'oklch(54.06% 0.209 269)'

    let lastTime = 0
    const frameInterval = 1000 / 30 // ~30fps for smooth scrolling

    const draw = (timestamp: number) => {
      animationRef.current = requestAnimationFrame(draw)

      // Throttle updates for consistent scrolling
      if (timestamp - lastTime < frameInterval) return
      lastTime = timestamp

      const canvasCtx = canvas.getContext('2d')
      if (!canvasCtx) return

      // Get current amplitude (average of low frequencies for voice)
      analyser.getByteFrequencyData(dataArray)
      let sum = 0
      const voiceRange = Math.floor(dataArray.length * 0.3) // Focus on lower frequencies
      for (let i = 0; i < voiceRange; i++) {
        sum += dataArray[i]
      }
      const avg = sum / voiceRange
      const normalizedValue = Math.max(4, (avg / 255) * height * 0.9)

      // Shift history left and add new value on right
      historyRef.current.shift()
      historyRef.current.push(normalizedValue)

      // Clear and draw
      canvasCtx.clearRect(0, 0, width, height)

      const totalWidth = barCount * (barWidth + gap) - gap
      let x = (width - totalWidth) / 2

      for (let i = 0; i < barCount; i++) {
        const barHeight = historyRef.current[i]

        const gradient = canvasCtx.createLinearGradient(
          0,
          height / 2 - barHeight / 2,
          0,
          height / 2 + barHeight / 2
        )
        gradient.addColorStop(0, `color-mix(in srgb, ${primaryColor}, transparent 60%)`)
        gradient.addColorStop(0.5, primaryColor)
        gradient.addColorStop(1, `color-mix(in srgb, ${primaryColor}, transparent 60%)`)

        canvasCtx.fillStyle = gradient

        const y = (height - barHeight) / 2
        const radius = barWidth / 2

        // Draw rounded pill
        canvasCtx.beginPath()
        canvasCtx.moveTo(x + radius, y)
        canvasCtx.lineTo(x + barWidth - radius, y)
        canvasCtx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius)
        canvasCtx.lineTo(x + barWidth, y + barHeight - radius)
        canvasCtx.quadraticCurveTo(
          x + barWidth,
          y + barHeight,
          x + barWidth - radius,
          y + barHeight
        )
        canvasCtx.lineTo(x + radius, y + barHeight)
        canvasCtx.quadraticCurveTo(x, y + barHeight, x, y + barHeight - radius)
        canvasCtx.lineTo(x, y + radius)
        canvasCtx.quadraticCurveTo(x, y, x + radius, y)
        canvasCtx.closePath()
        canvasCtx.fill()

        x += barWidth + gap
      }
    }

    animationRef.current = requestAnimationFrame(draw)

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
      if (contextRef.current) contextRef.current.close()
    }
  }, [stream])

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      width={300}
      height={48}
      style={{ width: '100%', height: '100%' }}
    />
  )
})

AudioVisualizer.displayName = 'AudioVisualizer'

export const RecordingView = ({
  recordingDuration,
  onCancel,
  onSend,
  mediaStream,
}: RecordingViewProps) => {
  const t = useTranslations()

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex h-12 w-full items-center justify-between gap-2 px-3 pb-2 sm:px-3.5">
      {/* Cancel Button */}
      <button
        type="button"
        onClick={onCancel}
        className="group bg-muted/50 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground focus:ring-destructive/50 relative flex size-9 shrink-0 items-center justify-center rounded-full transition-colors focus:ring-2 focus:outline-none"
        aria-label={t('messageInput.cancelRecording')}
      >
        <X className="h-5 w-5" />
      </button>

      {/* Main Recording Interface */}
      <div className="bg-muted/20 ring-border/50 relative flex h-9 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-3 shadow-inner ring-1 backdrop-blur-sm">
        {/* Blinking Recording Dot */}
        <div className="flex items-center gap-2">
          <div className="bg-destructive h-2.5 w-2.5 rounded-full" />
          <span className="text-foreground/90 font-mono text-sm font-medium tabular-nums">
            {formatDuration(recordingDuration)}
          </span>
        </div>

        {/* Separator */}
        <div className="bg-border/60 h-4 w-[1px]" />

        {/* Real-time Visualizer */}
        <div className="relative h-7 min-w-0 flex-1 opacity-90 transition-opacity">
          <AudioVisualizer stream={mediaStream} />
        </div>
      </div>

      {/* Send Button */}
      <button
        type="button"
        onClick={onSend}
        className="bg-primary text-primary-foreground focus:ring-primary/50 flex size-9 shrink-0 items-center justify-center rounded-full shadow-sm transition-all focus:ring-2 focus:outline-none"
        aria-label={t('messageInput.sendVoiceMessage')}
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </div>
  )
}
