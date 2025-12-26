'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { PanelLeftClose } from 'lucide-react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/authContext'
import { useChat } from '@/contexts/ChatContext'
import { ChatList } from '@/components/ChatView/ChatList/ChatList'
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

  // Make chat context optional - only use it if available
  let deselectChat: (() => void) | undefined
  try {
    const chatContext = useChat()
    deselectChat = chatContext.deselectChat
  } catch {
    // No ChatProvider, that's ok
  }

  const isCollapsed = state === 'collapsed'

  const handleNewChat = () => {
    deselectChat?.()
  }

  return (
    <>
      {/* Header: Sticky at top - Logo, Toggle, Primary Navigation */}
      <SidebarHeader className="gap-3 px-3 py-4 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:py-2">
        {/* Logo container - full size but clipped when collapsed */}
        <motion.div
          initial={false}
          animate={{
            width: isCollapsed ? '30px' : 'auto',
          }}
          className="overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <Image
              src="/assets/Xvago.png"
              alt="Xvago Logo"
              width={100}
              height={24}
              className="h-6 w-auto shrink-0"
            />
            {/* Collapse button - only visible when expanded, at far right */}
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <SidebarMenuButton
                  onClick={toggleSidebar}
                  tooltip={t('sidebar.collapseMenu')}
                  className="ml-auto shrink-0"
                >
                  <PanelLeftClose className="size-5" strokeWidth={1.5} />
                </SidebarMenuButton>
              </motion.div>
            )}
          </div>
        </motion.div>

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
          <SidebarGroupContent></SidebarGroupContent>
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
