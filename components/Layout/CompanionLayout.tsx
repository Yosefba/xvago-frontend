'use client'

import { cn } from '@/lib/utils'

interface CompanionLayoutProps {
  children: React.ReactNode
  companion?: React.ReactNode
  companionLabel: string
  className?: string
  mainClassName?: string
  companionClassName?: string
  mainScrollRoot?: boolean
}

export function CompanionLayout({
  children,
  companion,
  companionLabel,
  className,
  mainClassName,
  companionClassName,
  mainScrollRoot = false,
}: CompanionLayoutProps) {
  if (!companion) {
    return <>{children}</>
  }

  return (
    <div
      className={cn(
        'flex min-h-full flex-col md:grid md:h-full md:min-h-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:overflow-hidden',
        className
      )}
    >
      <div
        data-chat-thread-scroll-root={mainScrollRoot ? '' : undefined}
        className={cn(
          'companion-main-scrollbar min-w-0 md:min-h-0 md:overflow-y-auto',
          mainClassName
        )}
      >
        {children}
      </div>
      <aside
        aria-label={companionLabel}
        className={cn(
          'border-border bg-background hidden min-w-0 border-s md:flex md:min-h-0 md:flex-col md:overflow-hidden',
          companionClassName
        )}
      >
        {companion}
      </aside>
    </div>
  )
}
