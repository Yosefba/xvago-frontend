'use client'

import { ArrowDown, MessageCirclePlus } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ChatComposerCtaProps {
  ctaLabel: string
  isNearBottom: boolean
  newChatLabel: string
  onClick: () => void
}

export function ChatComposerCta({
  ctaLabel,
  isNearBottom,
  newChatLabel,
  onClick,
}: ChatComposerCtaProps) {
  return (
    <div className="mb-2 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        aria-label={ctaLabel}
        className={cn(
          buttonVariants({ variant: 'secondary', size: 'sm' }),
          'hover:bg-muted h-9 overflow-hidden border-none font-medium shadow-xs',
          isNearBottom ? 'rounded-2xl px-3' : 'size-9 rounded-full p-0'
        )}
      >
        {isNearBottom ? (
          <span className="flex items-center justify-center whitespace-nowrap">
            <MessageCirclePlus className="mr-1 h-4 w-4" />
            {newChatLabel}
          </span>
        ) : (
          <span className="flex items-center justify-center">
            <ArrowDown className="h-4 w-4" />
          </span>
        )}
      </button>
    </div>
  )
}
