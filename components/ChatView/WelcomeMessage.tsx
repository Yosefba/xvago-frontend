'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Compass, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { CompanionExplorePanel } from '@/components/ChatView/CompanionExplorePanel'
import { ExploreLocationPicker } from '@/components/explore/ExploreLocationPicker'
import { Button } from '@/components/ui/button'
import { useExploreScope } from '@/hooks/useExploreScope'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'

export function WelcomeMessage() {
  const t = useTranslations('chat.welcome')
  const { label, setScopeFromLocation } = useExploreScope()
  const [exploreOpen, setExploreOpen] = useState(false)

  return (
    <>
      <div className="flex w-full min-w-0 flex-col items-center gap-4 px-3 text-center">
        <h2 className="text-foreground flex w-full min-w-0 items-center justify-center gap-2 overflow-hidden text-center text-[clamp(1.125rem,5vw,1.5rem)] leading-8 font-semibold whitespace-nowrap md:gap-3 md:text-2xl">
          <Image
            src="/assets/xvago.svg"
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className="h-8 w-8 shrink-0"
          />
          <span className="min-w-0 overflow-hidden text-ellipsis">{t('composerLine')}</span>
        </h2>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="border-border bg-background text-foreground hover:bg-background hover:text-foreground focus-visible:border-border active:bg-background h-10 rounded-full border px-5 transition-none focus-visible:ring-0 md:hidden"
          onClick={() => setExploreOpen(true)}
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          {t('exploreButton')}
        </Button>
      </div>

      <Drawer open={exploreOpen} onOpenChange={setExploreOpen}>
        <DrawerContent className="h-dvh max-h-dvh overflow-hidden rounded-none! border-0 p-0 data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:h-dvh data-[vaul-drawer-direction=bottom]:max-h-dvh data-[vaul-drawer-direction=bottom]:rounded-none data-[vaul-drawer-direction=bottom]:border-0 md:hidden [&>div:first-child]:hidden">
          <DrawerHeader className="grid h-14 shrink-0 grid-cols-[40px_1fr_40px] items-center border-b px-4 py-2">
            <div />
            <div className="flex min-w-0 justify-center">
              <DrawerTitle className="sr-only">{t('exploreButton')}</DrawerTitle>
              <ExploreLocationPicker
                label={label}
                size="compact"
                onSelect={location => {
                  setScopeFromLocation(location)
                }}
              />
            </div>
            <DrawerClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full"
                aria-label="Close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DrawerClose>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-1 pb-4">
            {exploreOpen ? (
              <CompanionExplorePanel
                showHeader={false}
                openSearchDialogOnSelect
                onDestinationSelected={() => setExploreOpen(false)}
              />
            ) : null}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}
