'use client'

import React from 'react'
import { useLocale } from 'next-intl'
import { useSidebar } from '@/components/ui/sidebar'
import { getDirection } from '@/i18n/shared'
import { DrawerContent } from './DrawerContent'
import { Drawer, DrawerContent as DrawerContentUI, DrawerTitle } from '@/components/ui/drawer'
import { VisuallyHidden } from '@/components/ui/visually-hidden'

/**
 * Mobile-only sidebar drawer using the existing DrawerContent.
 * Visibility is controlled via CSS breakpoints to keep hydration stable.
 */
export function MobileSidebarDrawer() {
  const locale = useLocale()
  const { openMobile, setOpenMobile } = useSidebar()
  const direction = getDirection(locale) === 'rtl' ? 'right' : 'left'

  React.useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)')
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpenMobile(false)
      }
    }

    mql.addEventListener('change', closeOnDesktop)
    if (mql.matches) {
      setOpenMobile(false)
    }

    return () => mql.removeEventListener('change', closeOnDesktop)
  }, [setOpenMobile])

  return (
    <Drawer open={openMobile} onOpenChange={setOpenMobile} direction={direction}>
      <DrawerContentUI className="bg-background text-foreground w-[280px] p-0 md:hidden">
        <VisuallyHidden>
          <DrawerTitle>Navigation Menu</DrawerTitle>
        </VisuallyHidden>
        <DrawerContent />
      </DrawerContentUI>
    </Drawer>
  )
}
