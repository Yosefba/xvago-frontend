'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import { useSearchParams, useSelectedLayoutSegments } from 'next/navigation'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { TopBar } from '@/components/Sidebar/TopBar'
import MainLayoutProviders from './MainLayoutProviders'
import CoreProviders from '../../CoreProviders'
import AuthProviders from '../../AuthProviders'
import AuthIntentListener from './AuthIntentListener'
import AuthModalGate from './AuthModalGate'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ChatListProvider } from '@/contexts/ChatListContext'
import { ChatThreadProvider } from '@/contexts/ChatThreadContext'

// Lazy load sidebar components
const AppSidebar = dynamic(() =>
  import('@/components/Sidebar/AppSidebar').then(mod => mod.AppSidebar)
)
const MobileSidebarDrawer = dynamic(() =>
  import('@/components/Sidebar/MobileSidebarDrawer').then(mod => mod.MobileSidebarDrawer)
)

interface SidebarStateClientProps {
  children: React.ReactNode
}

function RouteScopedChatProviders({ children }: { children: React.ReactNode }) {
  const segments = useSelectedLayoutSegments()
  const isChatThreadScope = segments.includes('chats') || segments.includes('(chat)')

  return (
    <ChatListProvider defer={!isChatThreadScope}>
      {isChatThreadScope ? <ChatThreadProvider>{children}</ChatThreadProvider> : children}
    </ChatListProvider>
  )
}

function MainLayoutScope({ children }: { children: React.ReactNode }) {
  const segments = useSelectedLayoutSegments()
  const searchParams = useSearchParams()
  const isHome = segments.length === 0
  const hasAuthIntent = searchParams.get('auth') === '1'

  return (
    <AuthProviders deferAuth={isHome && !hasAuthIntent}>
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
export default function SidebarStateClient({ children }: SidebarStateClientProps) {
  return (
    <CoreProviders>
      <MainLayoutScope>
        <SidebarProvider>
          {/* Desktop Sidebar - hidden on mobile via shadcn internals */}
          <AppSidebar />

          {/* Mobile Drawer - rendered separately, unchanged */}
          <MobileSidebarDrawer />

          {/* Main content area - SidebarInset IS the <main> element */}
          <SidebarInset className="bg-sidebar flex flex-col md:h-svh md:overflow-hidden md:pe-2 md:pb-2">
            {/* TopBar - fixed at top on desktop, sticky on mobile */}
            <TopBar className="flex-none" />

            {/* Content scroll container - mobile: document scroll, desktop: inner scroll */}
            <div
              data-scroll-container
              className="bg-background flex-1 md:overflow-y-auto md:rounded-sm dark:md:border"
            >
              <ErrorBoundary>{children}</ErrorBoundary>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </MainLayoutScope>
    </CoreProviders>
  )
}
