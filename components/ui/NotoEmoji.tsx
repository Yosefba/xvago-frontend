'use client'

import React, { useEffect, useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { toCodePoint, NOTO_EMOJI_CDN_BASE } from '@/utils/emoji'
import { cn } from '@/lib/utils'

// Lazy-load Lottie (~50KB) - only loads when animation is active
const Lottie = dynamic(() => import('lottie-react'), {
  ssr: false,
  loading: () => null,
})

interface NotoEmojiProps {
  emoji: string
  className?: string
  size?: number
  animated?: boolean
  loop?: boolean
}

// Global cache for Lottie JSON data to prevent re-fetching
const lottieCache = new Map<string, Record<string, unknown>>()

export const NotoEmoji = React.memo(function NotoEmoji({
  emoji,
  className,
  size = 24,
  animated = false,
  loop = true,
}: NotoEmojiProps) {
  const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState(false)

  const codePoint = useMemo(() => toCodePoint(emoji), [emoji])

  // URLs
  const lottieUrl = `${NOTO_EMOJI_CDN_BASE}/${codePoint}/lottie.json`
  const staticUrl = `${NOTO_EMOJI_CDN_BASE}/${codePoint}/512.webp`

  // Load Lottie data if animated
  useEffect(() => {
    if (animated && !animationData && !error) {
      // Check cache first
      if (lottieCache.has(lottieUrl)) {
        setAnimationData(lottieCache.get(lottieUrl)!)
        return
      }

      fetch(lottieUrl)
        .then(async res => {
          if (!res.ok) throw new Error('Failed to load emoji')
          const data = await res.json()

          // Cache the data
          lottieCache.set(lottieUrl, data)

          setAnimationData(data)
        })
        .catch(() => setError(true))
    }
  }, [animated, lottieUrl, animationData, error])

  // Fallback to native emoji if error
  if (error) {
    return (
      <span className={cn('text-xl', className)} style={{ fontSize: size }}>
        {emoji}
      </span>
    )
  }

  // Determine if we should show the Lottie animation
  const showLottie = animationData && animated

  if (showLottie) {
    return (
      <div
        className={cn('inline-flex items-center justify-center', className)}
        style={{ width: size, height: size }}
      >
        <Lottie
          animationData={animationData}
          loop={loop}
          autoplay={true}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    )
  }

  // Static Image Mode (Default)
  // Also behaves as the "loading" state for Lottie if it's not ready yet
  return (
    <div
      className={cn('inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <Image
        src={staticUrl}
        alt={emoji}
        width={size}
        height={size}
        className={cn('inline-block object-contain', className)}
        onError={() => setError(true)}
        unoptimized
      />
    </div>
  )
})
