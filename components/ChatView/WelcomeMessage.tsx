'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Compass } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ChatPopularDestinationsPanel } from '@/components/ChatView/ChatPopularDestinationsPanel'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'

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
          variant="outline"
          size="sm"
          className="h-10 rounded-full px-5 md:hidden"
          onClick={() => setExploreOpen(true)}
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          {t('exploreButton')}
        </Button>
      </div>

      <Drawer open={exploreOpen} onOpenChange={setExploreOpen}>
        <DrawerContent className="h-[86dvh] max-h-[86dvh] overflow-hidden rounded-t-3xl! border-x-0 p-0 md:hidden">
          <DrawerHeader className="px-4 pb-2 text-center">
            <DrawerTitle>{t('exploreButton')}</DrawerTitle>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-hidden px-1 pb-4">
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
