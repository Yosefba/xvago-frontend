'use client'

import React from 'react'
import { MessageCirclePlus, PanelLeft, PanelRight } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { SIDEBAR_CONFIG } from '@/lib/animations/sidebar'
import { useRouter } from '@/i18n/routing'
import { useLocale, useTranslations } from 'next-intl'
import { useAuth } from '../../contexts/authContext'
import { NAVIGATION_ITEMS } from '@/lib/constants/navigation'
import { NavItem } from './NavItem'
import { UserMenu } from './UserMenu'
import { AuthButtons } from './AuthButtons'
import { Button } from '@/components/ui/button'
import { useSidebar } from '@/components/ui/sidebar'
import Image from 'next/image'
import { getDirection } from '@/i18n/shared'
import { openUserSettingsDialog } from '@/components/Profile/userSettingsDialogActions'
import { LazyChatList } from './LazyChatList'
import {
  SIDEBAR_ICON_STROKE,
  sidebarLeadingSlotClass,
  sidebarTrailingSlotClass,
} from './sidebarLayout'

export const DrawerContent: React.FC = () => {
  const t = useTranslations()
  const locale = useLocale()
  const { user, loading } = useAuth()
  const router = useRouter()
  const { setOpenMobile, isMobile } = useSidebar()
  const isRTL = getDirection(locale) === 'rtl'

  const handleClose = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const handleNavigation = (path: string) => {
    router.push(path)
    handleClose()
  }

  const handleNewChat = () => {
    router.push('/')
    handleClose()
  }

  const handleGuestSettingsOpen = () => {
    handleClose()
    setTimeout(() => {
      openUserSettingsDialog()
    }, 0)
  }

  return (
    <div className="text-foreground flex h-full w-full flex-col px-3 py-2 text-sm leading-6">
      {/* Header */}
      <div className="flex min-h-16 items-center gap-3 px-1">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={sidebarLeadingSlotClass}>
            <Image
              src="/assets/xvago.svg"
              alt="Xvago Logo"
              width={32}
              height={32}
              className="block size-8 shrink-0"
            />
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key="logo-text"
              initial={{ opacity: 0, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(4px)' }}
              transition={SIDEBAR_CONFIG.CONTENT}
              className="inline-flex text-lg leading-6 font-semibold whitespace-nowrap"
            >
              Xvago
            </motion.span>
          </AnimatePresence>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleClose}
          className={`${sidebarTrailingSlotClass} text-foreground`}
        >
          {isRTL ? (
            <PanelRight strokeWidth={SIDEBAR_ICON_STROKE} />
          ) : (
            <PanelLeft strokeWidth={SIDEBAR_ICON_STROKE} />
          )}
        </Button>
      </div>

      {/* New Chat Button */}
      <Button
        onClick={handleNewChat}
        variant="secondary"
        className="mb-2 h-10 w-full rounded-xl border shadow-sm"
      >
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          <MessageCirclePlus size={18} />
          {t('chatList.newChat')}
        </span>
      </Button>

      {/* Navigation Items */}
      <div className="mb-2">
        {NAVIGATION_ITEMS.filter(
          item => (item.enabled ?? true) && (!item.requiresAuth || user)
        ).map(item => (
          item.external ? (
            <NavItem
              key={item.href}
              icon={<item.icon className="size-4.5" />}
              label={t(item.title)}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClose}
            />
          ) : (
            <NavItem
              key={item.href}
              icon={<item.icon className="size-4.5" />}
              label={t(item.title)}
              onClick={() => handleNavigation(item.href)}
            />
          )
        ))}
      </div>

      {/* Chat List */}
      <div className="flex min-h-0 flex-1 flex-col">
        <LazyChatList onChatSelect={handleClose} />
      </div>

      {/* Authentication Section */}
      <div className="pt-2">
        {loading ? (
          <p className="text-muted-foreground px-2 text-xs">{t('sidebar.loading')}</p>
        ) : user ? (
          <UserMenu onBeforeOpenSettings={handleClose} />
        ) : (
          <AuthButtons
            variant="sidebar"
            guestAction="settings"
            onSettingsClick={handleGuestSettingsOpen}
          />
        )}
      </div>
    </div>
  )
}
