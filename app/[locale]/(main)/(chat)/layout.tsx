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
    <div className="relative h-full min-h-0">
      <div data-chat-thread-scroll-root className="relative min-h-0 px-2 md:h-full md:overflow-y-auto">
        {children}
        <div className="pointer-events-none h-40" aria-hidden="true" />
      </div>
      <div className="pointer-events-none fixed bottom-0 w-full md:absolute">
        <div className="from-background via-background/75 pointer-events-none absolute inset-x-0 bottom-0 z-0 h-50 bg-gradient-to-t to-transparent md:mx-4" />
        <div className="pointer-events-auto relative z-10">
          <MessageInput />
        </div>
      </div>
    </div>
  )
}
