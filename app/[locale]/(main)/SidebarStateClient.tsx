'use client'

import React from 'react'
import { useSearchParams, useSelectedLayoutSegments } from 'next/navigation'
import dynamic from 'next/dynamic'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { TopBar } from '@/components/Sidebar/TopBar'
import { AppSidebar } from '@/components/Sidebar/AppSidebar'
import { MobileSidebarDrawer } from '@/components/Sidebar/MobileSidebarDrawer'
import MainLayoutProviders from './MainLayoutProviders'
import CoreProviders from '../../CoreProviders'
import AuthProviders from '../../AuthProviders'
import AuthIntentListener from './AuthIntentListener'
import AuthModalGate from './AuthModalGate'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ChatListProvider } from '@/contexts/ChatListContext'
import { ChatThreadProvider } from '@/contexts/ChatThreadContext'
import { ChatRunProvider } from '@/contexts/ChatRunContext'
import { ChatShortlistProvider } from '@/contexts/ChatShortlistContext'
import { loadUserSettingsDialog } from '@/components/Profile/userSettingsDialogLoader'
import { useUserSettingsDialogStore } from '@/stores/userSettingsDialogStore'
import type { CurrencySnapshot } from '@/lib/currency/model'
import type { AuthBootstrap } from '@/lib/auth/bootstrap'

interface SidebarStateClientProps {
  children: React.ReactNode
  currencySnapshot: CurrencySnapshot
  authBootstrap?: AuthBootstrap
  initialSidebarOpen?: boolean
}

const UserSettingsDialog = dynamic(
  () => loadUserSettingsDialog().then(mod => mod.UserSettingsDialog),
  { ssr: false }
)

function UserSettingsDialogHost() {
  const open = useUserSettingsDialogStore(state => state.open)
  const closeDialog = useUserSettingsDialogStore(state => state.closeDialog)

  if (!open) {
    return null
  }

  return <UserSettingsDialog open={open} onClose={closeDialog} />
}

function RouteScopedChatProviders({ children }: { children: React.ReactNode }) {
  const segments = useSelectedLayoutSegments()
  const isChatThreadScope = segments.includes('chats') || segments.includes('(chat)')

  return (
    <ChatListProvider defer={!isChatThreadScope}>
      {isChatThreadScope ? (
        <ChatThreadProvider>
          <ChatRunProvider>
            <ChatShortlistProvider>{children}</ChatShortlistProvider>
          </ChatRunProvider>
        </ChatThreadProvider>
      ) : (
        children
      )}
    </ChatListProvider>
  )
}

function MainLayoutScope({
  children,
  authBootstrap,
}: {
  children: React.ReactNode
  authBootstrap?: AuthBootstrap
}) {
  const segments = useSelectedLayoutSegments()
  const searchParams = useSearchParams()
  const isHome = segments.length === 0
  const hasAuthIntent = searchParams.get('auth') === '1'

  return (
    <AuthProviders authBootstrap={authBootstrap} deferAuth={isHome && !hasAuthIntent}>
      <AuthIntentListener />
      <MainLayoutProviders>
        <RouteScopedChatProviders>{children}</RouteScopedChatProviders>
      </MainLayoutProviders>
      <AuthModalGate />
    </AuthProviders>
  )
}

/**
 * Client wrapper for sidebar state management and layout providers
 * Uses SidebarProvider with built-in grid animations
 * Renders desktop sidebar and mobile drawer separately
 */
export default function SidebarStateClient({
  children,
  currencySnapshot,
  authBootstrap,
  initialSidebarOpen,
}: SidebarStateClientProps) {
  const segments = useSelectedLayoutSegments()
  const isChatRoute = segments.includes('(chat)') || segments.includes('chats')
  const insetClassName = isChatRoute
    ? 'bg-background flex min-h-dvh flex-col md:h-svh md:min-h-0 md:overflow-hidden md:pe-2 md:pb-2'
    : 'bg-background flex flex-col md:h-svh md:overflow-hidden md:pe-2 md:pb-2'
  const contentClassName = isChatRoute
    ? 'bg-background flex min-h-0 flex-1 flex-col md:overflow-hidden md:rounded-lg md:border'
    : 'bg-background flex min-h-0 flex-1 flex-col md:overflow-y-auto md:rounded-lg md:border'

  return (
    <CoreProviders currencySnapshot={currencySnapshot}>
      <MainLayoutScope authBootstrap={authBootstrap}>
        <SidebarProvider defaultOpen={initialSidebarOpen}>
          {/* Desktop Sidebar - hidden on mobile via shadcn internals */}
          <AppSidebar />

          {/* Mobile Drawer - rendered separately, unchanged */}
          <MobileSidebarDrawer />

          {/* Main content area - SidebarInset IS the <main> element */}
          <SidebarInset className={insetClassName}>
            {/* TopBar stays in normal flow for every route and breakpoint. */}
            <TopBar className="flex-none" />

            {/* Chat owns its viewport; other routes keep mobile document scroll. */}
            <div data-scroll-container className={contentClassName}>
              <ErrorBoundary>{children}</ErrorBoundary>
            </div>
          </SidebarInset>

          <UserSettingsDialogHost />
        </SidebarProvider>
      </MainLayoutScope>
    </CoreProviders>
  )
}
