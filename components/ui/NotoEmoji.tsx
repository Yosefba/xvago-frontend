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
  hover?: boolean
}

export function NotoEmoji({
  emoji,
  className,
  size = 24,
  animated = true,
  loop = true,
  hover = false,
}: NotoEmojiProps) {
  const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const codePoint = useMemo(() => toCodePoint(emoji), [emoji])

  // URLs
  const lottieUrl = `${NOTO_EMOJI_CDN_BASE}/${codePoint}/lottie.json`
  const staticUrl = `${NOTO_EMOJI_CDN_BASE}/${codePoint}/512.webp`

  useEffect(() => {
    if (animated && !animationData && !error) {
      fetch(lottieUrl)
        .then(async res => {
          if (!res.ok) throw new Error('Failed to load emoji')
          const data = await res.json()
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

  // Static Image Mode
  if (!animated) {
    return (
      <Image
        src={staticUrl}
        alt={emoji}
        width={size}
        height={size}
        className={cn('inline-block object-contain', className)}
        onError={() => setError(true)}
        unoptimized
      />
    )
  }

  // Loading State for Animation
  if (!animationData) {
    return (
      <Image
        src={staticUrl} // Show static while loading Lottie
        alt={emoji}
        width={size}
        height={size}
        className={cn('inline-block object-contain opacity-50', className)}
        onError={() => setError(true)}
        unoptimized
      />
    )
  }

  // Lottie Animation Mode
  return (
    <div
      className={cn('inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      onMouseEnter={() => hover && setIsHovered(true)}
      onMouseLeave={() => hover && setIsHovered(false)}
    >
      <Lottie
        animationData={animationData}
        loop={hover ? isHovered : loop}
        autoplay={hover ? isHovered : true}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  )
}
