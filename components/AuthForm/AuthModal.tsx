'use client'

import type { ReactNode } from 'react'

import { X } from 'lucide-react'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { useIsMobile } from '@/hooks/use-mobile'

interface AuthModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}

export function AuthModal({ open, onOpenChange, children }: AuthModalProps) {
  const isMobile = useIsMobile()
  const locale = useLocale()
  const t = useTranslations('auth')
  const closeLabel = 'Close'
  const termsNotice = (
    <p className="text-muted-foreground text-sm leading-relaxed">
      <Link
        href={`/${locale}/legal/privacy-policy`}
        className="hover:text-foreground underline underline-offset-4 transition-colors"
        onClick={() => onOpenChange(false)}
      >
        {t('otp.termsNotice')}
      </Link>
    </p>
  )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="bg-card max-h-[92dvh] rounded-t-[28px] border-x-0 border-t p-0">
          <VisuallyHidden>
            <DrawerTitle>{t('loginSignup')}</DrawerTitle>
            <DrawerDescription>{t('otp.welcomeDescription')}</DrawerDescription>
          </VisuallyHidden>
          <div className="overflow-x-hidden overflow-y-auto overscroll-contain">
            <div className="px-5 pt-5 pb-6">{children}</div>
            <div className="border-border/80 border-t px-5 py-4 pb-[max(env(safe-area-inset-bottom),1rem)]">
              {termsNotice}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[clamp(24.5rem,25vw,28.5rem)] max-w-[calc(100%-2rem)] overflow-hidden border-0 bg-transparent p-0 shadow-none"
      >
        <VisuallyHidden>
          <DialogTitle>{t('loginSignup')}</DialogTitle>
          <DialogDescription>{t('otp.welcomeDescription')}</DialogDescription>
        </VisuallyHidden>
        <div className="border-border/80 bg-card relative overflow-hidden rounded-[28px] border shadow-[0_24px_60px_-36px_rgba(15,23,42,0.55)]">
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground hover:text-foreground hover:bg-muted absolute top-3 right-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="max-h-[82dvh] overflow-x-hidden overflow-y-auto px-4 pt-12 pb-6 sm:px-5">
            {children}
          </div>
          <div className="border-border/80 border-t px-4 py-4 sm:px-5">{termsNotice}</div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
