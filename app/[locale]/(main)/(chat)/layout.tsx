import { ChatLayoutFrame } from '@/components/ChatView/ChatLayoutFrame'

interface ChatLayoutProps {
  children: React.ReactNode
}

/**
 * Chat layout for home and thread pages.
 * Desktop uses the app shell scroll container with an in-flow sticky composer dock.
 * Mobile keeps the composer fixed and reserves space inside the document flow.
 */
export default function ChatLayout({ children }: ChatLayoutProps) {
  return <ChatLayoutFrame>{children}</ChatLayoutFrame>
}
