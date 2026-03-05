'use client'

import React from 'react'
import { useLocale } from 'next-intl'
import { Sidebar } from '@/components/ui/sidebar'
import { getDirection } from '@/i18n/shared'
import { DesktopSidebarContent } from './DesktopSidebarContent'
import { useIsMobile } from '@/hooks/use-mobile'

/**
 * Desktop sidebar component that shows icons when collapsed
 * and full content when expanded.
 * Uses shadcn's Sidebar component with smooth CSS animations.
 * Mobile version is handled by MobileSidebarDrawer.
 */
export function AppSidebar() {
  const isMobile = useIsMobile()
  const locale = useLocale()
  const side = getDirection(locale) === 'rtl' ? 'right' : 'left'

  if (isMobile) {
    return null
  }

  return (
    <Sidebar side={side} collapsible="icon" className="border-none">
      <DesktopSidebarContent />
    </Sidebar>
  )
}
