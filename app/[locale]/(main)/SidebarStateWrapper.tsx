'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { TopBar } from '@/components/Sidebar/TopBar'
import MainLayoutProviders from './MainLayoutProviders'
import AuthModalContainer from '@/components/AuthForm/AuthModalContainer'
import { ErrorBoundary } from '@/components/ErrorBoundary'

// Lazy load sidebar components
const AppSidebar = dynamic(() =>
  import('@/components/Sidebar/AppSidebar').then(mod => mod.AppSidebar)
)
const MobileSidebarDrawer = dynamic(() =>
  import('@/components/Sidebar/MobileSidebarDrawer').then(mod => mod.MobileSidebarDrawer)
)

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
      <AuthModalContainer />
    </MainLayoutProviders>
  )
}
