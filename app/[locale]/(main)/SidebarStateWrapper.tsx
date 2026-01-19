'use client'

import React from 'react'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/Sidebar/AppSidebar'
import { TopBar } from '@/components/Sidebar/TopBar'
import { MobileSidebarDrawer } from '@/components/Sidebar/MobileSidebarDrawer'
import MainLayoutProviders from './MainLayoutProviders'
import AuthModalContainer from '@/components/AuthForm/AuthModalContainer'
import { ErrorBoundary } from '@/components/ErrorBoundary'

interface SidebarStateWrapperProps {
  children: React.ReactNode
  defaultOpen?: boolean
}

/**
 * Client wrapper for sidebar state management and layout providers
 * Uses SidebarProvider with built-in grid animations
 * Renders desktop sidebar and mobile drawer separately
 */
export default function SidebarStateWrapper({
  children,
  defaultOpen = false,
}: SidebarStateWrapperProps) {
  return (
    <MainLayoutProviders>
      <SidebarProvider defaultOpen={defaultOpen}>
        {/* Desktop Sidebar - hidden on mobile via shadcn internals */}
        <AppSidebar />

        {/* Mobile Drawer - rendered separately, unchanged */}
        <MobileSidebarDrawer />

        {/* Main content area - SidebarInset IS the <main> element */}
        <SidebarInset className="bg-sidebar flex flex-col md:h-svh md:overflow-hidden">
          {/* TopBar - fixed at top on desktop, sticky on mobile */}
          <TopBar className="flex-none" />

          {/* Content scroll container - mobile: document scroll, desktop: inner scroll */}
          <div
            data-scroll-container
            className="bg-background [&::-webkit-scrollbar-thumb]:bg-border min-h-0 flex-1 md:me-2 md:mb-2 md:overflow-y-auto md:rounded-sm md:border [&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:transition-colors [&::-webkit-scrollbar-track]:bg-transparent"
          >
            <ErrorBoundary>{children}</ErrorBoundary>
          </div>
        </SidebarInset>
      </SidebarProvider>
      <AuthModalContainer />
    </MainLayoutProviders>
  )
}
