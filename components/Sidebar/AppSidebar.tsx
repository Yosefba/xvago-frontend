'use client'

import React from 'react'
import { useIsMobile } from '@/hooks/use-mobile'
import { Sidebar } from '@/components/ui/sidebar'
import { DesktopSidebarContent } from './DesktopSidebarContent'

/**
 * Desktop sidebar component that shows icons when collapsed
 * and full content when expanded.
 * Uses shadcn's Sidebar component with smooth CSS animations.
 * Mobile version is handled by MobileSidebarDrawer.
 */
export function AppSidebar() {
  const isMobile = useIsMobile()

  // Only render on desktop (mobile uses MobileSidebarDrawer)
  if (isMobile) {
    return null
  }

  return (
    <Sidebar collapsible="icon" className="border-none">
      <DesktopSidebarContent />
    </Sidebar>
  )
}
