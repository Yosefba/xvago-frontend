'use client'

import { FavoritesProvider } from '@/contexts/FavoritesContext'

/**
 * Feature-specific providers for the main layout routes
 * This component wraps routes that need:
 * - FavoritesProvider for favorites management
 *
 * Chat providers are intentionally scoped separately to chat routes.
 */
export default function MainLayoutProviders({ children }: { children: React.ReactNode }) {
  return <FavoritesProvider>{children}</FavoritesProvider>
}
