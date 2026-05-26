'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Compass } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useIsMobile } from '@/hooks/use-mobile'
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight'
import { WELCOME_CONFIG } from '@/lib/animations/welcome'
import { ChatPopularDestinationsPanel } from '@/components/ChatView/ChatPopularDestinationsPanel'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'

export function WelcomeMessage() {
  const t = useTranslations('chat.welcome')
  const isMobile = useIsMobile()
  const { isKeyboardOpen } = useKeyboardHeight()
  const [exploreOpen, setExploreOpen] = useState(false)
  const hideMobileHero = isMobile && isKeyboardOpen

  return (
    <>
      <motion.div
        className={cn(
          'flex min-h-0 flex-1 flex-col overflow-hidden px-0 pt-4 sm:pt-8 md:hidden',
          hideMobileHero && 'hidden'
        )}
        initial={WELCOME_CONFIG.CONTAINER.initial}
        animate={WELCOME_CONFIG.CONTAINER.animate}
        exit={WELCOME_CONFIG.CONTAINER.exit}
        transition={WELCOME_CONFIG.CONTAINER.transition}
      >
        <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
          <div className="flex flex-1 items-center justify-center py-8 text-center md:hidden">
            <div className="flex flex-col items-center gap-4 px-4">
              <h2 className="text-foreground inline-flex items-center justify-center gap-3 text-2xl leading-8 font-semibold text-balance">
                <Image
                  src="/assets/xvago.svg"
                  alt=""
                  aria-hidden="true"
                  width={36}
                  height={36}
                  className="h-9 w-9 shrink-0"
                />
                <span>{t('composerLine')}</span>
              </h2>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 rounded-full px-5"
                onClick={() => setExploreOpen(true)}
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                {t('exploreButton')}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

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
