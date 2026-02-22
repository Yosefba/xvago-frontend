'use client'

import React from 'react'
import { useLocale } from 'next-intl'
import { Sidebar } from '@/components/ui/sidebar'
import { getDirection } from '@/i18n/shared'
import { DesktopSidebarContent } from './DesktopSidebarContent'

/**
 * Desktop sidebar component that shows icons when collapsed
 * and full content when expanded.
 * Uses shadcn's Sidebar component with smooth CSS animations.
 * Mobile version is handled by MobileSidebarDrawer.
 */
export function AppSidebar() {
  const locale = useLocale()
  const side = getDirection(locale) === 'rtl' ? 'right' : 'left'

  return (
    <Sidebar side={side} collapsible="icon" className="border-none">
      <DesktopSidebarContent />
    </Sidebar>
  )
}
