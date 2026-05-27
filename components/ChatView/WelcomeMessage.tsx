'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Compass, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ChatPopularDestinationsPanel } from '@/components/ChatView/ChatPopularDestinationsPanel'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'

export function WelcomeMessage() {
  const t = useTranslations('chat.welcome')
  const [exploreOpen, setExploreOpen] = useState(false)

  return (
    <>
      <div className="flex w-full flex-col items-center gap-4 px-3 text-center">
        <h2 className="text-foreground inline-flex items-center justify-center gap-2 text-center text-2xl leading-8 font-medium whitespace-nowrap md:gap-3 md:text-2xl md:font-semibold">
          <Image
            src="/assets/xvago.svg"
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className="h-8 w-8 shrink-0"
          />
          <span>{t('composerLine')}</span>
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
          <DrawerHeader className="grid h-14 shrink-0 grid-cols-[40px_1fr_40px] items-center border-b px-4 py-2 text-center">
            <div />
            <DrawerTitle className="text-base leading-6">{t('exploreButton')}</DrawerTitle>
            <DrawerClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full"
                aria-label={t('exploreButton')}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DrawerClose>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-1 pb-4">
            {exploreOpen ? (
              <ChatPopularDestinationsPanel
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
