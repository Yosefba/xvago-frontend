'use client'

import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, m } from 'framer-motion'
import { PanelLeftClose, PanelRightClose } from 'lucide-react'
import { useRouter } from '@/i18n/routing'
import { useLocale, useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/authContext'
import { SIDEBAR_CONFIG } from '@/lib/animations/sidebar'
import { getDirection } from '@/i18n/shared'
import { UserSettingsDialog } from '@/components/Profile/UserSettingsDialog'
import { NavMain } from '@/components/Sidebar/NavMain'
import { NavUser } from '@/components/Sidebar/NavUser'
import { ChatListSkeleton } from '@/components/ChatView/ChatList/ChatListSkeleton'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenuButton,
  useSidebar,
} from '@/components/ui/sidebar'
import Image from 'next/image'

const ChatList = dynamic(
  () => import('../ChatView/ChatList/ChatList').then(mod => mod.ChatList),
  {
    loading: () => <ChatListSkeleton />,
  }
)
/**
 * Desktop sidebar content following shadcn patterns for smooth CSS animations.
 * Architecture:
 * - SidebarHeader (sticky): Logo, toggle, and primary navigation
 * - SidebarContent (scrollable): Chat list only
 * - SidebarFooter (sticky): User menu
 */
export function DesktopSidebarContent() {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const { user, loading, logout, openAuthModal } = useAuth()
  const { state, toggleSidebar } = useSidebar()
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false)
  const isRTL = getDirection(locale) === 'rtl'

  const isCollapsed = state === 'collapsed'

  const handleNewChat = () => {
    router.push('/')
  }

  return (
    <>
      {/* Header: Sticky at top - Logo, Toggle, Primary Navigation */}
      <SidebarHeader className="gap-0 px-1 pt-3 group-data-[collapsible=icon]:px-1">
        <div className="relative flex h-10 items-center justify-between overflow-hidden">
          {/* Logo - using shadcn pattern */}
          <div className="flex h-10 items-center gap-2 px-2 group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-2">
            <Image
              src="/assets/xvago.svg"
              alt="Xvago Logo"
              width={28}
              height={28}
              className="block shrink-0"
            />
            <AnimatePresence initial={false} mode="popLayout">
              {!isCollapsed && (
                <m.span
                  key="logo-text"
                  initial={{ opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(4px)' }}
                  transition={SIDEBAR_CONFIG.CONTENT}
                  className="inline-flex text-lg leading-6 font-semibold whitespace-nowrap"
                >
                  Xvago
                </m.span>
              )}
            </AnimatePresence>
          </div>

          {/* Collapse button - only visible when expanded */}
          <AnimatePresence initial={false} mode="popLayout">
            {!isCollapsed && (
              <m.div
                key="collapse-button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={SIDEBAR_CONFIG.CONTENT}
              >
                <SidebarMenuButton
                  onClick={toggleSidebar}
                  tooltip={t('sidebar.collapseMenu')}
                  className="shrink-0"
                >
                  {isRTL ? <PanelRightClose /> : <PanelLeftClose />}
                </SidebarMenuButton>
              </m.div>
            )}
          </AnimatePresence>
        </div>
        <NavMain
          isCollapsed={isCollapsed}
          user={user}
          onNewChat={handleNewChat}
          onToggleSidebar={toggleSidebar}
        />
      </SidebarHeader>

      <SidebarContent className="overflow-hidden group-data-[collapsible=icon]:overflow-hidden">
        <SidebarGroup className="flex min-h-0 flex-1 p-1 group-data-[collapsible=icon]:hidden">
          <SidebarGroupContent className="flex min-h-0 flex-1 flex-col">
            <ChatList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer: Sticky at bottom - User Menu */}
      <SidebarFooter className="px-1">
        <NavUser
          user={user}
          loading={loading}
          isCollapsed={isCollapsed}
          onOpenSettings={() => setSettingsDialogOpen(true)}
          onLogout={logout}
          onOpenAuthModal={openAuthModal}
        />
      </SidebarFooter>

      <UserSettingsDialog open={settingsDialogOpen} onClose={() => setSettingsDialogOpen(false)} />
    </>
  )
}
