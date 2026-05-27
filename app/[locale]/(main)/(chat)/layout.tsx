import { ChatLayoutFrame } from '@/components/ChatView/ChatLayoutFrame'
import { ChatPopularDestinationsPanel } from '@/components/ChatView/ChatPopularDestinationsPanel'

interface ChatLayoutProps {
  children: React.ReactNode
}

/**
 * Chat layout for home and thread pages.
 * Empty chats center the welcome content and composer together.
 * Active chats scroll inside the thread pane with a sticky composer dock.
 */
export default function ChatLayout({ children }: ChatLayoutProps) {
  return (
    <ChatLayoutFrame companion={<ChatPopularDestinationsPanel />}>{children}</ChatLayoutFrame>
  )
}
