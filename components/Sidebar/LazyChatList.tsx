'use client'

import dynamic from 'next/dynamic'
import { ChatListSkeleton } from '@/components/ChatView/ChatList/ChatListSkeleton'

interface LazyChatListProps {
  onChatSelect?: () => void
}

const ChatList = dynamic(() => import('../ChatView/ChatList/ChatList').then(mod => mod.ChatList), {
  loading: () => <ChatListSkeleton />,
})

export function LazyChatList({ onChatSelect }: LazyChatListProps) {
  return <ChatList onChatSelect={onChatSelect} />
}
