import { ChatLayoutFrame } from '@/components/ChatView/ChatLayoutFrame'
import { CompanionExplorePanel } from '@/components/ChatView/CompanionExplorePanel'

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
    <ChatLayoutFrame companion={<CompanionExplorePanel />}>{children}</ChatLayoutFrame>
  )
}
