'use client'

import React from 'react'
import { useSearchParams, useSelectedLayoutSegments } from 'next/navigation'
import dynamic from 'next/dynamic'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { TopBar } from '@/components/Sidebar/TopBar'
import { AppSidebar } from '@/components/Sidebar/AppSidebar'
import { MobileSidebarDrawer } from '@/components/Sidebar/MobileSidebarDrawer'
import CoreProviders from '../../CoreProviders'
import AuthProviders from '../../AuthProviders'
import AuthIntentListener from './AuthIntentListener'
import AuthModalGate from './AuthModalGate'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ChatListProvider } from '@/contexts/ChatListContext'
import { ChatThreadProvider } from '@/contexts/ChatThreadContext'
import { ChatRunProvider } from '@/contexts/ChatRunContext'
import { SavedItemsProvider } from '@/contexts/SavedItemsContext'
import { loadUserSettingsDialog } from '@/components/Profile/userSettingsDialogLoader'
import { useUserSettingsDialogStore } from '@/stores/userSettingsDialogStore'
import type { CurrencySnapshot } from '@/lib/currency/model'
import type { ExploreScopeSnapshot } from '@/lib/explore/scope'
import type { AuthBootstrap } from '@/lib/auth/bootstrap'

interface SidebarStateClientProps {
  children: React.ReactNode
  currencySnapshot: CurrencySnapshot
  exploreScopeSnapshot?: ExploreScopeSnapshot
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

function RouteScopedChatProviders({
  children,
  segments,
}: {
  children: React.ReactNode
  segments: string[]
}) {
  const isChatThreadScope = segments.includes('chats') || segments.includes('(chat)')

  return (
    <ChatListProvider defer={!isChatThreadScope}>
      {isChatThreadScope ? (
        <ChatThreadProvider>
          <ChatRunProvider>{children}</ChatRunProvider>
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
  segments,
}: {
  children: React.ReactNode
  authBootstrap?: AuthBootstrap
  segments: string[]
}) {
  const searchParams = useSearchParams()
  const isHome = segments.length === 0
  const hasAuthIntent = searchParams.get('auth') === '1'

  return (
    <AuthProviders authBootstrap={authBootstrap} deferAuth={isHome && !hasAuthIntent}>
      <AuthIntentListener />
      <SavedItemsProvider>
        <RouteScopedChatProviders segments={segments}>{children}</RouteScopedChatProviders>
      </SavedItemsProvider>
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
  exploreScopeSnapshot = {},
  authBootstrap,
  initialSidebarOpen,
}: SidebarStateClientProps) {
  const segments = useSelectedLayoutSegments()
  const isChatRoute = segments.includes('(chat)') || segments.includes('chats')
  const insetClassName = isChatRoute
    ? 'bg-background md:bg-sidebar flex min-h-dvh flex-col md:h-svh md:min-h-0 md:overflow-hidden md:pe-2 md:pb-2'
    : 'bg-background md:bg-sidebar flex flex-col md:h-svh md:overflow-hidden md:pe-2 md:pb-2'
  const contentClassName = isChatRoute
    ? 'bg-sidebar flex min-h-0 flex-1 flex-col md:overflow-hidden  '
    : 'bg-sidebar flex min-h-0 flex-1 flex-col md:overflow-y-auto  '

  return (
    <CoreProviders currencySnapshot={currencySnapshot} exploreScopeSnapshot={exploreScopeSnapshot}>
      <MainLayoutScope authBootstrap={authBootstrap} segments={segments}>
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
