'use client'

import React from 'react'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/Sidebar/AppSidebar'
import { TopBar } from '@/components/Sidebar/TopBar'
import { MobileSidebarDrawer } from '@/components/Sidebar/MobileSidebarDrawer'
import MainLayoutProviders from './MainLayoutProviders'
import AuthModalContainer from '@/components/AuthForm/AuthModalContainer'
import { ScrollArea } from '@/components/ui/scroll-area'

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
          {/* Sticky header */}
          <TopBar />

          {/* Content wrapper - mobile: document scroll, desktop: inner scroll */}
          <div className="md:bg-card flex min-h-0 flex-1 flex-col md:mr-2 md:mb-2 md:overflow-hidden md:rounded-sm md:border">
            <ScrollArea className="flex-1 md:overflow-auto">{children}</ScrollArea>
          </div>
        </SidebarInset>
      </SidebarProvider>
      <AuthModalContainer />
    </MainLayoutProviders>
  )
}
