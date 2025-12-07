'use client';

import { useState } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { CookiesProvider } from 'react-cookie';
import { SnackbarProvider } from 'notistack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import theme from '@/theme/chatTheme';
import { AuthProvider } from '@/contexts/authContext';
import { FavoritesProvider } from '@/contexts/FavoritesContext';
import { ChatProvider } from '@/contexts/ChatContext';
import { SearchProvider } from '@/contexts/SearchContext';
import AuthModalContainer from '@/components/AuthForm/AuthModalContainer';

/**
 * Client-side providers wrapper for the Next.js app
 * This component wraps the app with:
 * - React Query for server state management
 * - MUI Theme Provider
 * - CSS Baseline (MUI normalization)
 * - Cookies Provider for cookie management
 * - Snackbar Provider for notifications
 * - Auth Provider for authentication state
 * - Favorites Provider for favorites management
 * - Chat Provider for chat state management
 * - Search Provider for hotel search state
 * - Auth Modal Container for global login/signup modal
 *
 * Note: i18n is handled by NextIntlClientProvider in [locale]/layout.tsx
 */
export default function Providers({ children }: { children: React.ReactNode }) {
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
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
        <CookiesProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <SnackbarProvider
              maxSnack={3}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              autoHideDuration={4000}
            >
              <AuthProvider>
                <ChatProvider>
                  <SearchProvider>
                    <FavoritesProvider>
                      {children}
                      <AuthModalContainer />
                    </FavoritesProvider>
                  </SearchProvider>
                </ChatProvider>
              </AuthProvider>
            </SnackbarProvider>
          </ThemeProvider>
        </CookiesProvider>
      </NextThemesProvider>
    </QueryClientProvider>
  );
}
