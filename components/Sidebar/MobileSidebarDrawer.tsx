'use client'

import React from 'react'
import { useIsMobile } from '@/hooks/use-mobile'
import { useSidebar } from '@/components/ui/sidebar'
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
  const { openMobile, setOpenMobile } = useSidebar()

  // Only render on mobile
  if (!isMobile) {
    return null
  }

  return (
    <Drawer open={openMobile} onOpenChange={setOpenMobile} direction="left">
      <DrawerContentUI className="bg-background text-foreground h-full w-[280px] p-0">
        <VisuallyHidden>
          <DrawerTitle>Navigation Menu</DrawerTitle>
        </VisuallyHidden>
        <DrawerContent
          onChatSelect={() => setOpenMobile(false)}
          onItemClick={() => setOpenMobile(false)}
        />
      </DrawerContentUI>
    </Drawer>
  )
}
