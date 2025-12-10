'use client';

import { useState } from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * Minimal providers for the booking confirmation page
 * This component provides only essential functionality:
 * - React Query for booking status polling
 * - Next Themes for basic theming
 *
 * This keeps the booking page lightweight (~40% lighter than full provider stack)
 * since it doesn't need auth, search, favorites, chat, or notifications.
 */
export default function MinimalProviders({ children }: { children: React.ReactNode }) {
  // Create a stable QueryClient instance per component instance
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            gcTime: 5 * 60 * 1000, // 5 minutes
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
        {children}
      </NextThemesProvider>
    </QueryClientProvider>
  );
}
