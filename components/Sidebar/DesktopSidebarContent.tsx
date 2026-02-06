'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PanelLeftClose } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/authContext'
import { useOptionalChat } from '@/hooks/use-optional-chat'
import { SIDEBAR_CONFIG } from '@/lib/animations/sidebar'
import { UserSettingsDialog } from '@/components/Profile/UserSettingsDialog'
import { NavMain } from '@/components/Sidebar/NavMain'
import { NavUser } from '@/components/Sidebar/NavUser'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenuButton,
  useSidebar,
} from '@/components/ui/sidebar'
import { ChatList } from '../ChatView/ChatList/ChatList'
import Image from 'next/image'
/**
 * Desktop sidebar content following shadcn patterns for smooth CSS animations.
 * Architecture:
 * - SidebarHeader (sticky): Logo, toggle, and primary navigation
 * - SidebarContent (scrollable): Chat list only
 * - SidebarFooter (sticky): User menu
 */
export function DesktopSidebarContent() {
  const t = useTranslations()
  const { user, loading, logout, openAuthModal } = useAuth()
  const { state, toggleSidebar } = useSidebar()
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false)
  const { deselectChat } = useOptionalChat()

  const isCollapsed = state === 'collapsed'

  const handleNewChat = () => {
    deselectChat?.()
  }

  return (
    <>
      {/* Header: Sticky at top - Logo, Toggle, Primary Navigation */}
      <SidebarHeader className="gap-0 px-1 pt-3 group-data-[collapsible=icon]:px-1">
        <div className="relative flex h-10 items-center justify-between overflow-hidden">
          {/* Logo - using shadcn pattern */}
          <div className="flex h-10 items-center gap-2 px-1.5 group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-1.5">
            <Image
              src="/assets/xvago.svg"
              alt="Xvago Logo"
              width={32}
              height={32}
              className="block shrink-0"
            />
            <AnimatePresence initial={false} mode="popLayout">
              {!isCollapsed && (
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
              )}
            </AnimatePresence>
          </div>

          {/* Collapse button - only visible when expanded */}
          <AnimatePresence initial={false} mode="popLayout">
            {!isCollapsed && (
              <motion.div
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
                  <PanelLeftClose />
                </SidebarMenuButton>
              </motion.div>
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
