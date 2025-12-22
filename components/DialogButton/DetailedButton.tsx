'use client'

import { memo, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronRight, Hotel } from 'lucide-react'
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
  const t = useTranslations('dialogButton')
  const imgSrc = useMemo(() => {
    if (!photoPath || photoPath.trim() === '') return null
    return photoPath.replace('{size}', '320x175')
  }, [photoPath])

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={onOpen}
        className={cn(
          'group border-border bg-background relative flex cursor-pointer items-stretch overflow-hidden rounded-lg border shadow-sm',
          'transition-all duration-250 ease-in-out',
          'hover:shadow-md active:shadow-sm',
          'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
          'h-[100px] w-full sm:h-[110px] md:h-[120px] md:w-[500px]',
          'my-2 overflow-hidden rounded-lg'
        )}
      >
        {/* Image/Avatar Section */}
        <div
          className={cn(
            'relative flex shrink-0 items-center justify-center',
            'w-20 min-w-[80px] sm:w-[100px] sm:min-w-[100px] md:w-[120px] md:min-w-[120px]'
          )}
        >
          {imgSrc ? (
            <Avatar key={imgSrc} className="h-full w-full rounded-none">
              <AvatarImage
                src={imgSrc}
                alt={label}
                className="h-full w-full object-cover"
                key={imgSrc}
              />
              <AvatarFallback className="bg-muted rounded-none">
                <Hotel className="text-muted-foreground h-9 w-9 sm:h-11 sm:w-11 md:h-12 md:w-12" />
              </AvatarFallback>
            </Avatar>
          ) : (
            <Skeleton className="h-full w-full rounded-none" />
          )}
        </div>

        {/* Content Section */}
        <div
          className={cn(
            'flex min-w-0 grow flex-col justify-center',
            'gap-1.5 sm:gap-2',
            'px-3 sm:px-4 md:px-5',
            'py-2 sm:py-3'
          )}
        >
          <h3
            className={cn(
              'text-foreground leading-tight font-semibold',
              'line-clamp-2 overflow-hidden text-ellipsis',
              'text-sm sm:text-[0.95rem] md:text-base'
            )}
          >
            {label}
          </h3>

          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <span
                className={cn(
                  'text-muted-foreground font-medium',
                  'text-[0.7rem] sm:text-[0.72rem] md:text-xs'
                )}
              >
                {t('checkIn')}
              </span>
              <span
                className={cn(
                  'text-foreground font-semibold',
                  'text-[0.7rem] sm:text-[0.72rem] md:text-xs'
                )}
              >
                {checkIn}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <span
                className={cn(
                  'text-muted-foreground font-medium',
                  'text-[0.7rem] sm:text-[0.72rem] md:text-xs'
                )}
              >
                {t('checkOut')}
              </span>
              <span
                className={cn(
                  'text-foreground font-semibold',
                  'text-[0.7rem] sm:text-[0.72rem] md:text-xs'
                )}
              >
                {checkOut}
              </span>
            </div>
          </div>
        </div>

        {/* Vertical Divider */}
        <Separator
          orientation="vertical"
          className={cn('mx-1 my-3 sm:mx-2 sm:my-4', 'hidden sm:block')}
        />

        {/* Arrow Icon */}
        <div
          className={cn(
            'flex items-center px-3 sm:px-4',
            'text-muted-foreground transition-colors duration-200',
            'group-hover:text-primary'
          )}
        >
          <ChevronRight
            className={cn(
              'h-4 w-4 sm:h-[18px] sm:w-[18px]',
              'transition-transform duration-200',
              'group-hover:translate-x-0.5'
            )}
          />
        </div>
      </button>
    </div>
  )
})
