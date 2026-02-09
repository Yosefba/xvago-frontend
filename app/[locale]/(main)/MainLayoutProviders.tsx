'use client'

import { ChatListProvider } from '@/contexts/ChatListContext'
import { ChatThreadProvider } from '@/contexts/ChatThreadContext'
import { FavoritesProvider } from '@/contexts/FavoritesContext'

/**
 * Feature-specific providers for the main layout routes
 * This component wraps routes that need:
 * - ChatListProvider for chat list and navigation state
 * - ChatThreadProvider for messages and streaming state
 * - FavoritesProvider for favorites management
 *
 * These providers are scoped to the (main) route group to avoid
 * loading them in routes that don't need them (e.g., booking confirmation).
 */
export default function MainLayoutProviders({
  children,
  deferChatLoad = false,
}: {
  children: React.ReactNode
  deferChatLoad?: boolean
}) {
  return (
    <ChatListProvider defer={deferChatLoad}>
      <ChatThreadProvider>
        <FavoritesProvider>{children}</FavoritesProvider>
      </ChatThreadProvider>
    </ChatListProvider>
  )
}
