'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HotelRatingStarsProps {
  rating: number
  size?: 'sm' | 'md' | 'lg' | number
  className?: string
  starClassName?: string
  ariaLabel?: string
}

const SIZE_MAP: Record<'sm' | 'md' | 'lg', number> = {
  sm: 14,
  md: 16,
  lg: 20,
}

export function HotelRatingStars({
  rating,
  size = 'md',
  className,
  starClassName,
  ariaLabel,
}: HotelRatingStarsProps) {
  const roundedRating = Math.round(rating)

  if (roundedRating <= 0) {
    return null
  }

  const resolvedSize = typeof size === 'number' ? size : SIZE_MAP[size]
  const containerProps = ariaLabel
    ? { role: 'img' as const, 'aria-label': ariaLabel }
    : { 'aria-hidden': true as const }

  return (
    <div className={cn('flex items-center gap-0.5', className)} {...containerProps}>
      {Array.from({ length: roundedRating }).map((_, index) => (
        <Star
          key={index}
          size={resolvedSize}
          className={cn('hotel-rating-star shrink-0', starClassName)}
        />
      ))}
    </div>
  )
}
