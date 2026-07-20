'use client'

import { cn } from '@/lib/utils'

interface CompanionLayoutProps {
  children: React.ReactNode
  companion?: React.ReactNode
  companionLabel: string
  className?: string
  mainClassName?: string
  companionClassName?: string
}

export function CompanionLayout({
  children,
  companion,
  companionLabel,
  className,
  mainClassName,
  companionClassName,
}: CompanionLayoutProps) {
  if (!companion) {
    return <>{children}</>
  }

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col md:grid md:h-full md:min-h-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:overflow-hidden',
        className
      )}
    >
      <div className={cn('flex min-h-0 min-w-0 flex-1 flex-col bg-background md:rounded-xl', mainClassName)}>{children}</div>
      <aside
        aria-label={companionLabel}
        className={cn(
          'bg-sidebar hidden min-w-0 md:flex md:min-h-0 md:flex-col md:overflow-hidden',
          companionClassName
        )}
      >
        {companion}
      </aside>
    </div>
  )
}
