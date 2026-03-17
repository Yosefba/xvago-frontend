'use client'

import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

interface ChatListSkeletonProps {
  className?: string
}

export function ChatListSkeleton({ className }: ChatListSkeletonProps) {
  const sectionSkeleton = [
    ['w-16', ['w-11/12', 'w-4/5', 'w-10/12']],
    ['w-14', ['w-5/6', 'w-4/6']],
    ['w-20', ['w-10/12', 'w-9/12', 'w-7/12']],
  ] as const

  return (
    <div className={cn('min-h-0 flex h-full flex-1 flex-col py-1', className)} aria-hidden="true">
      <div className="space-y-3">
        {sectionSkeleton.map(([headerWidth, itemWidths], sectionIndex) => (
          <div key={sectionIndex}>
            <div className="mb-2 px-3 pt-3 pb-1">
              <Skeleton className={cn('h-3 rounded-sm', headerWidth)} />
            </div>
            <div className="space-y-0.5 px-0.5">
              {itemWidths.map((itemWidth, itemIndex) => (
                <div
                  key={`${sectionIndex}-${itemIndex}`}
                  className="flex items-center rounded-lg px-2 py-2.5"
                >
                  <Skeleton className={cn('h-4 rounded-sm', itemWidth)} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex-1" />
    </div>
  )
}
