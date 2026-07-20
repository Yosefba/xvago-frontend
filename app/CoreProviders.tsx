'use client'

import { useState, useEffect } from 'react'
import { useLocale } from 'next-intl'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { setAcceptLanguage } from '@/lib/api/client'
import type { CurrencySnapshot } from '@/lib/currency/model'
import type { ExploreScopeSnapshot } from '@/lib/explore/scope'
import { useCurrencyStore } from '@/lib/stores/currency-store'
import { bootstrapExploreScopeSnapshot } from '@/hooks/useExploreScope'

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

function ExploreScopeBootstrap({ snapshot }: { snapshot: ExploreScopeSnapshot }) {
  bootstrapExploreScopeSnapshot(snapshot)

  useEffect(() => {
    bootstrapExploreScopeSnapshot(snapshot)
  }, [snapshot])

  return null
}

function CurrencyBootstrap({ snapshot }: { snapshot: CurrencySnapshot }) {
  const bootstrapFromSnapshot = useCurrencyStore(state => state.bootstrapFromSnapshot)
  const snapshotCurrency = snapshot.selectedCurrency

  useEffect(() => {
    bootstrapFromSnapshot({
      selectedCurrency: snapshotCurrency,
    })
  }, [bootstrapFromSnapshot, snapshotCurrency])

  return null
}

/**
 * Core client-side providers for the Next.js app
 * This component wraps the app with essential providers:
 * - React Query for server state management
 * - Next Themes for theme management
 * Feature-specific providers (Auth, Search, Favorites, Chat) are scoped to routes that need them.
 */
export default function CoreProviders({
  children,
  currencySnapshot,
  exploreScopeSnapshot = {},
}: {
  children: React.ReactNode
  currencySnapshot: CurrencySnapshot
  exploreScopeSnapshot?: ExploreScopeSnapshot
}) {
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
        <LocaleSync />
        <CurrencyBootstrap snapshot={currencySnapshot} />
        <ExploreScopeBootstrap snapshot={exploreScopeSnapshot} />
        {children}
      </NextThemesProvider>
    </QueryClientProvider>
  )
}
