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
      <div className="min-h-0 overflow-y-auto">{children}</div>
      <div className="sticky bottom-0">
        <MessageInput />
      </div>
    </div>
  )
}
