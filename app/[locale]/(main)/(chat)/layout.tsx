'use client'

import { MessageInput } from '@/components/ChatView/MessageInput'

interface ChatLayoutProps {
  children: React.ReactNode
}

/**
 * Chat layout - wraps home page and chat pages
 * MessageInput persists here across route changes, enabling smooth animations
 */
export default function ChatLayout({ children }: ChatLayoutProps) {
  return (
    <>
      {children}
      <MessageInput />
    </>
  )
}
