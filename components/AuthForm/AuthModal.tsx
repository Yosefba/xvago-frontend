'use client'

import type { ReactNode } from 'react'

import { useTranslations } from 'next-intl'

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
  const t = useTranslations('auth')

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[85vh]">
          <VisuallyHidden>
            <DrawerTitle>{t('loginSignup')}</DrawerTitle>
            <DrawerDescription>{t('otp.welcomeDescription')}</DrawerDescription>
          </VisuallyHidden>
          <div className="overflow-y-auto overscroll-contain px-5 pt-2 pb-[max(env(safe-area-inset-bottom),2rem)]">
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-[420px]">
        <VisuallyHidden>
          <DialogTitle>{t('loginSignup')}</DialogTitle>
          <DialogDescription>{t('otp.welcomeDescription')}</DialogDescription>
        </VisuallyHidden>
        <div className="p-6">{children}</div>
      </DialogContent>
    </Dialog>
  )
}
