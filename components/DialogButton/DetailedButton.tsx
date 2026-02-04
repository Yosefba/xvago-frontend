'use client'

import { memo, useMemo } from 'react'
import { useLocale } from 'next-intl'
import { ChevronRight, Hotel, Calendar } from 'lucide-react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

export interface DetailedButtonProps {
  /** Full path of the image hosted by Hotelbeds */
  photoPath: string
  /** Click handler – opens the dialog */
  onOpen: () => void
  /** Text displayed on the button */
  label: string
  /** Check-in date string */
  checkIn: string
  /** Check-out date string */
  checkOut: string
}

/**
 * DetailedButton is a compact, accessible button that displays hotel search summary
 * with a preview image, label, and check-in/check-out dates.
 * Clicking it opens the full hotel search dialog.
 *
 * Features:
 * - Responsive design (adapts to xs, sm, md breakpoints)
 * - Graceful image loading with fallback
 * - Accessible keyboard navigation
 * - Smooth hover effects
 */
export const DetailedButton = memo(function DetailedButton({
  photoPath,
  onOpen,
  label,
  checkIn,
  checkOut,
}: DetailedButtonProps) {
  const locale = useLocale()

  const imgSrc = useMemo(() => {
    if (!photoPath || photoPath.trim() === '') return null
    return photoPath.replace('{size}', '320x175')
  }, [photoPath])

  const dateRange = useMemo(() => {
    try {
      const d1 = new Date(checkIn)
      const d2 = new Date(checkOut)
      if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return `${checkIn} - ${checkOut}`

      const formatter = new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })

      // formatRange is supported in modern environments
      if (typeof formatter.formatRange === 'function') {
        return formatter.formatRange(d1, d2)
      }

      return `${formatter.format(d1)} - ${formatter.format(d2)}`
    } catch (e) {
      return `${checkIn} - ${checkOut}`
    }
  }, [checkIn, checkOut, locale])

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={onOpen}
        className={cn(
          'group border-border bg-card relative flex cursor-pointer items-stretch overflow-hidden border',
          'transition-all duration-300 ease-in-out',
          '[@media(hover:hover)]:hover:border-primary/50 hover:shadow-md',
          'active:scale-[0.98] active:duration-75',
          'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
          'h-[100px] w-full sm:h-[120px] md:h-[140px] md:w-[500px]',
          'my-2 rounded-2xl'
        )}
      >
        {/* Image/Avatar Section */}
        <div
          className={cn(
            'relative flex shrink-0 items-center justify-center overflow-hidden',
            'w-[100px] sm:w-[130px] md:w-[160px]'
          )}
        >
          {imgSrc ? (
            <Avatar key={imgSrc} className="h-full w-full rounded-none">
              <AvatarImage
                src={imgSrc}
                alt={label}
                className={cn('h-full w-full object-cover transition-transform duration-500')}
                key={imgSrc}
              />
              <AvatarFallback className="bg-muted flex h-full w-full items-center justify-center rounded-none">
                <Hotel className="text-muted-foreground h-8 w-8 sm:h-10 sm:w-10" />
              </AvatarFallback>
            </Avatar>
          ) : (
            <Skeleton className="h-full w-full rounded-none" />
          )}

          {/* subtle gradient overlay on image edge */}
          <div className="from-card/10 absolute inset-y-0 right-0 w-8 bg-gradient-to-l to-transparent" />
        </div>

        {/* Content Section */}
        <div
          className={cn('flex min-w-0 grow flex-col justify-center text-left', 'gap-2 px-4 py-3')}
        >
          <div className="flex flex-col gap-1.5">
            <h3
              className={cn(
                'text-foreground font-semibold tracking-tight',
                'line-clamp-1 text-ellipsis',
                'text-base sm:text-lg'
              )}
            >
              {label}
            </h3>

            <div className="text-muted-foreground flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <div className="flex flex-col text-xs leading-none font-medium sm:flex-row sm:gap-1 sm:text-sm">
                <span className="text-foreground/80">{dateRange}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Icon */}
        <div
          className={cn(
            'flex items-center pr-3 pl-1 sm:pr-4',
            'text-muted-foreground/50 transition-colors duration-200',
            '[@media(hover:hover)]:group-hover:text-primary'
          )}
        >
          <ChevronRight
            className={cn(
              'h-5 w-5 sm:h-6 sm:w-6',
              'transition-transform duration-300',
              '[@media(hover:hover)]:group-hover:translate-x-1'
            )}
          />
        </div>
      </button>
    </div>
  )
})
