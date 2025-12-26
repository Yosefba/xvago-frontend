'use client'

import React from 'react'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/Sidebar/AppSidebar'
import { TopBar } from '@/components/Sidebar/TopBar'
import { MobileSidebarDrawer } from '@/components/Sidebar/MobileSidebarDrawer'
import MainLayoutProviders from './MainLayoutProviders'
import AuthModalContainer from '@/components/AuthForm/AuthModalContainer'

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
        <SidebarInset className="flex flex-col">
          {/* Sticky header */}
          <TopBar />

          {/* Content wrapper - document handles scrolling */}
          <div className="flex flex-1 flex-col">{children}</div>
        </SidebarInset>
      </SidebarProvider>
      <AuthModalContainer />
    </MainLayoutProviders>
  )
}
