'use client'

import dynamic from 'next/dynamic'

const ChatView = dynamic(() => import('@/components/ChatView/ChatView').then(mod => mod.ChatView), {
  ssr: false,
})

export default function ChatPage() {
  return <ChatView />
}
