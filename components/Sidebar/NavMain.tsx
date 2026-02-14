'use client'

import { PanelLeft, PanelRight } from 'lucide-react'
import { TbMessageCirclePlus } from 'react-icons/tb'
import { AnimatePresence, m } from 'framer-motion'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
import { SIDEBAR_CONFIG } from '@/lib/animations/sidebar'
import { NAVIGATION_ITEMS } from '@/lib/constants/navigation'
import { getDirection } from '@/i18n/shared'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

interface NavMainProps {
  isCollapsed: boolean
  user: { firstName?: string; email?: string } | null
  onNewChat: () => void
  onToggleSidebar: () => void
}

export function NavMain({ isCollapsed, user, onNewChat, onToggleSidebar }: NavMainProps) {
  const t = useTranslations()
  const locale = useLocale()
  const isRTL = getDirection(locale) === 'rtl'

  const textVariants = {
    expanded: { opacity: 1, filter: 'blur(0px)' },
    collapsed: { opacity: 0, filter: 'blur(4px)' },
  }

  // Filter items based on auth requirements
  const items = user ? NAVIGATION_ITEMS.filter(item => !item.requiresAuth || user) : []

  return (
    <SidebarGroup className="px-0.5 group-data-[collapsible=icon]:px-0.5">
      <SidebarGroupContent>
        <SidebarMenu className="transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-[collapsible=icon]:gap-0">
          {/* Expand button - only when collapsed, as first menu item */}
          <AnimatePresence initial={false}>
            {isCollapsed ? (
              <m.li
                key="expand-button"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={SIDEBAR_CONFIG.CONTENT}
                style={{ overflow: 'hidden' }}
              >
                <SidebarMenuButton
                  type="button"
                  onClick={onToggleSidebar}
                  tooltip={t('sidebar.openMenu')}
                >
                  {isRTL ? <PanelRight /> : <PanelLeft />}
                </SidebarMenuButton>
              </m.li>
            ) : null}
          </AnimatePresence>

          {/* New Chat Button */}
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              onClick={onNewChat}
              tooltip={t('chatList.newChat')}
              className="gap-3"
            >
              <TbMessageCirclePlus />
              <AnimatePresence initial={false} mode="popLayout">
                {!isCollapsed && (
                  <m.span
                    key="new-chat-label"
                    variants={textVariants}
                    initial="collapsed"
                    animate="expanded"
                    exit="collapsed"
                    transition={SIDEBAR_CONFIG.CONTENT}
                    className="inline-flex"
                  >
                    {t('chatList.newChat')}
                  </m.span>
                )}
              </AnimatePresence>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {items.map(item => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild tooltip={t(item.title)} className="gap-3">
                <Link href={item.href}>
                  <item.icon />
                  <AnimatePresence initial={false} mode="popLayout">
                    {!isCollapsed && (
                      <m.span
                        key={`${item.href}-label`}
                        variants={textVariants}
                        initial="collapsed"
                        animate="expanded"
                        exit="collapsed"
                        transition={SIDEBAR_CONFIG.CONTENT}
                        className="inline-flex"
                      >
                        {t(item.title)}
                      </m.span>
                    )}
                  </AnimatePresence>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
