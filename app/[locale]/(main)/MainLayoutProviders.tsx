'use client';

import { ChatProvider } from '@/contexts/ChatContext';
import { SearchProvider } from '@/contexts/SearchContext';
import { FavoritesProvider } from '@/contexts/FavoritesContext';

/**
 * Feature-specific providers for the main layout routes
 * This component wraps routes that need:
 * - Chat Provider for chat state management
 * - Search Provider for hotel search state
 * - Favorites Provider for favorites management
 *
 * These providers are scoped to the (main) route group to avoid
 * loading them in routes that don't need them (e.g., booking confirmation).
 */
export default function MainLayoutProviders({ children }: { children: React.ReactNode }) {
  return (
    <ChatProvider>
      <SearchProvider>
        <FavoritesProvider>{children}</FavoritesProvider>
      </SearchProvider>
    </ChatProvider>
  );
}
