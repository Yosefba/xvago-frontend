'use client'

import { useState, useEffect } from 'react'
import { useLocale } from 'next-intl'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { SnackbarProvider } from 'notistack'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/contexts/authContext'
import { setAcceptLanguage } from '@/lib/api/client'

/**
 * Component that syncs the current locale with the API client Accept-Language header
 */
function LocaleSync() {
  const locale = useLocale()

  useEffect(() => {
    setAcceptLanguage(locale)
  }, [locale])

  return null
}

/**
 * Core client-side providers for the Next.js app
 * This component wraps the app with essential providers:
 * - React Query for server state management
 * - Next Themes for theme management
 * - Snackbar Provider for notifications
 * - Auth Provider for authentication state
 *
 * Feature-specific providers (Search, Favorites, Chat) are scoped to routes that need them.
 */
export default function CoreProviders({ children }: { children: React.ReactNode }) {
  // Create a stable QueryClient instance per component instance
  // This ensures proper SSR hydration
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // With SSR, we usually want to set some default staleTime above 0 to avoid refetching immediately on the client
            staleTime: 60 * 1000, // 1 minute
            gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
            refetchOnWindowFocus: false, // Disable refetch on window focus for better UX
            retry: 1, // Retry failed requests once
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
        <SnackbarProvider
          maxSnack={3}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          autoHideDuration={4000}
        >
          <AuthProvider>
            <LocaleSync />
            {children}
          </AuthProvider>
        </SnackbarProvider>
      </NextThemesProvider>
    </QueryClientProvider>
  )
}
