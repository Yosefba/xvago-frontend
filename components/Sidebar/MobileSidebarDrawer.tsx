'use client'

import React from 'react'
import { useLocale } from 'next-intl'
import { useIsMobile } from '@/hooks/use-mobile'
import { useSidebar } from '@/components/ui/sidebar'
import { getDirection } from '@/i18n/shared'
import { DrawerContent } from './DrawerContent'
import { Drawer, DrawerContent as DrawerContentUI, DrawerTitle } from '@/components/ui/drawer'
import { VisuallyHidden } from '@/components/ui/visually-hidden'

/**
 * Mobile-only sidebar drawer using the existing DrawerContent.
 * Only renders on mobile devices (< 768px).
 * Uses shadcn's useSidebar hook for open/close state.
 */
export function MobileSidebarDrawer() {
  const isMobile = useIsMobile()
  const locale = useLocale()
  const { openMobile, setOpenMobile } = useSidebar()
  const direction = getDirection(locale) === 'rtl' ? 'right' : 'left'

  // Only render on mobile
  if (!isMobile) {
    return null
  }

  return (
    <Drawer open={openMobile} onOpenChange={setOpenMobile} direction={direction}>
      <DrawerContentUI className="bg-sidebar text-foreground h-full w-[280px] p-0">
        <VisuallyHidden>
          <DrawerTitle>Navigation Menu</DrawerTitle>
        </VisuallyHidden>
        <DrawerContent />
      </DrawerContentUI>
    </Drawer>
  )
}
