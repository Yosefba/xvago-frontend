'use client'

import dynamic from 'next/dynamic'

// Lazy-load MessageInput to reduce initial JS bundle
// This defers audio recording, streaming, and autocomplete until needed
const MessageInput = dynamic(
  () => import('@/components/ChatView/MessageInput').then(mod => mod.MessageInput),
  { ssr: false }
)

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
    <div className="relative h-full min-h-0">
      <div className="relative h-full min-h-0 overflow-y-auto px-2">
        {children}
        <div className="pointer-events-none h-40" aria-hidden="true" />
      </div>
      <div className="pointer-events-none fixed bottom-0 w-full md:absolute">
        <div className="from-background via-background/75 pointer-events-none absolute inset-x-0 bottom-0 h-50 bg-gradient-to-t to-transparent md:mx-4" />
        <div className="pointer-events-auto">
          <MessageInput />
        </div>
      </div>
    </div>
  )
}
