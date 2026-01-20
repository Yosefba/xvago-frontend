'use client'

import { MessageInput } from '@/components/ChatView/MessageInput'

interface ChatLayoutProps {
  children: React.ReactNode
}

/**
 * Chat layout - wraps home page and chat pages
 * Uses CSS Grid with children taking ~80% and MessageInput sticky at bottom
 * Animations work relative to the grid container
 */
export default function ChatLayout({ children }: ChatLayoutProps) {
  return (
    <div className="grid h-full min-h-0 grid-rows-[1fr_auto]">
      <div className="min-h-0 overflow-y-auto pb-0 md:pb-30">{children}</div>

      <div className="sticky bottom-0 w-full md:absolute">
        <div className="from-background via-background/75 pointer-events-none absolute inset-x-10 bottom-3 h-50 bg-gradient-to-t to-transparent" />
        <MessageInput />
      </div>
    </div>
  )
}
