'use client'

import React from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { PanelLeftClose, PanelRightClose } from 'lucide-react'
import { useRouter } from '@/i18n/routing'
import { useLocale, useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/authContext'
import { SIDEBAR_CONFIG } from '@/lib/animations/sidebar'
import { getDirection } from '@/i18n/shared'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { NavMain } from '@/components/Sidebar/NavMain'
import { NavUser } from '@/components/Sidebar/NavUser'
import { openUserSettingsDialog } from '@/components/Profile/userSettingsDialogActions'
import { LazyChatList } from './LazyChatList'
import {
  SIDEBAR_ICON_STROKE,
  sidebarLeadingSlotClass,
  sidebarRowClass,
  sidebarTrailingSlotClass,
} from './sidebarLayout'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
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
  const locale = useLocale()
  const router = useRouter()
  const { user, loading, logout, openAuthModal } = useAuth()
  const { state, toggleSidebar } = useSidebar()
  const isRTL = getDirection(locale) === 'rtl'
  const prefersReducedMotion = useReducedMotion()

  const isCollapsed = state === 'collapsed'
  const labelDurationMs = prefersReducedMotion ? 10 : 300
  const labelOffsetPx = isRTL ? 6 : -6
  const logoLabelStyle: React.CSSProperties = {
    maxWidth: isCollapsed ? '0px' : '10rem',
    opacity: isCollapsed ? 0 : 1,
    filter: isCollapsed ? 'blur(4px)' : 'blur(0px)',
    transform: `translateX(${isCollapsed ? labelOffsetPx : 0}px)`,
    transitionProperty: 'max-width, opacity, transform, filter',
    transitionDuration: `${labelDurationMs}ms`,
    transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
    transitionDelay: '0ms',
  }

  const handleNewChat = () => {
    router.push('/')
  }

  return (
    <>
      {/* Header: Sticky at top - Logo, Toggle, Primary Navigation */}
      <SidebarHeader className="gap-0 px-1 pt-3 group-data-[collapsible=icon]:px-1">
        <div>
          <SidebarGroup className="px-0.5 pt-0">
            <SidebarGroupContent>
              <SidebarMenu className="transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-[collapsible=icon]:gap-0">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    className={`${sidebarRowClass} hover:bg-transparent hover:text-inherit active:bg-transparent active:text-inherit`}
                  >
                    <div>
                      <span className={sidebarLeadingSlotClass}>
                        <Image
                          src="/assets/xvago.svg"
                          alt="Xvago Logo"
                          width={32}
                          height={32}
                          className="block size-8 max-w-none shrink-0 object-contain"
                        />
                      </span>
                      <div
                        className="min-w-0 flex-1 overflow-hidden whitespace-nowrap"
                        style={logoLabelStyle}
                      >
                        <span className="inline-flex text-lg leading-6 font-semibold whitespace-nowrap">
                          Xvago
                        </span>
                      </div>
                      <AnimatePresence initial={false} mode="popLayout">
                        {!isCollapsed && (
                          <m.span
                            key="collapse-button"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={SIDEBAR_CONFIG.CONTENT}
                            className={sidebarTrailingSlotClass}
                          >
                            <button
                              type="button"
                              onClick={toggleSidebar}
                              aria-label={t('sidebar.collapseMenu')}
                              className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring flex size-8 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-2"
                            >
                              {isRTL ? (
                                <PanelRightClose strokeWidth={SIDEBAR_ICON_STROKE} />
                              ) : (
                                <PanelLeftClose strokeWidth={SIDEBAR_ICON_STROKE} />
                              )}
                            </button>
                          </m.span>
                        )}
                      </AnimatePresence>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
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
            <LazyChatList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer: Sticky at bottom - User Menu */}
      <SidebarFooter className="px-1">
        <NavUser
          user={user}
          loading={loading}
          isCollapsed={isCollapsed}
          onOpenSettings={openUserSettingsDialog}
          onLogout={logout}
          onOpenAuthModal={openAuthModal}
        />
      </SidebarFooter>
    </>
  )
}
