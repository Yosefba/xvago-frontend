'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PanelLeftClose } from 'lucide-react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/authContext'
import { useOptionalChat } from '@/hooks/use-optional-chat'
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
      <SidebarHeader className="gap-3 px-3 py-4 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:py-2">
        <div className="relative flex items-center overflow-hidden">
          {/* Logo - clipped when collapsed */}
          <motion.div
            initial={false}
            animate={{ maxWidth: isCollapsed ? 30 : 200 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`min-w-0 overflow-hidden ${isCollapsed ? '' : 'pr-10'}`}
          >
            <motion.div
              initial={false}
              animate={{ scale: isCollapsed ? 0.94 : 1 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="origin-left"
            >
              <Image
                src="/assets/Xvago.png"
                alt="Xvago Logo"
                width={100}
                height={24}
                className="h-10 w-auto shrink-0"
              />
            </motion.div>
          </motion.div>

          {/* Collapse button - only visible when expanded, at far right */}
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                key="collapse-button"
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="absolute top-1/2 right-0 -translate-y-1/2"
              >
                <SidebarMenuButton
                  onClick={toggleSidebar}
                  tooltip={t('sidebar.collapseMenu')}
                  className="shrink-0"
                >
                  <PanelLeftClose className="size-5" />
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

      {/* Content: Scrollable - Chat List Only */}
      <SidebarContent className="group-data-[collapsible=icon]:overflow-hidden">
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupContent>
            <ChatList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer: Sticky at bottom - User Menu */}
      <SidebarFooter>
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
