import { ChatLayoutFrame } from '@/components/ChatView/ChatLayoutFrame'
import { ChatPopularDestinationsPanel } from '@/components/ChatView/ChatPopularDestinationsPanel'

interface ChatLayoutProps {
  children: React.ReactNode
}

/**
 * Chat layout for home and thread pages.
 * Desktop uses the app shell scroll container with an in-flow sticky composer dock.
 * Mobile uses a sticky composer in empty state, then fixed once messages exist.
 */
export default function ChatLayout({ children }: ChatLayoutProps) {
  return (
    <ChatLayoutFrame companion={<ChatPopularDestinationsPanel />}>{children}</ChatLayoutFrame>
  )
}
