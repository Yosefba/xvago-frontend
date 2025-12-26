'use client'

import { type LucideIcon, CalendarDays, Heart, MessageCirclePlus, PanelLeft } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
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

  const items: Array<{
    title: string
    href: string
    icon: LucideIcon
  }> = user
    ? [
        {
          title: t('sidebar.myBookings'),
          href: '/my-bookings',
          icon: CalendarDays,
        },
        {
          title: t('sidebar.myFavorites'),
          href: '/my-favorites',
          icon: Heart,
        },
      ]
    : []

  return (
    <SidebarGroup className="p-0">
      <SidebarGroupContent>
        <SidebarMenu>
          {/* Expand button - only when collapsed, as first menu item */}
          <AnimatePresence initial={false}>
            {isCollapsed ? (
              <motion.li
                key="expand-button"
                data-sidebar="menu-item"
                className="group/menu-item relative"
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 4 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <SidebarMenuButton
                  type="button"
                  onClick={onToggleSidebar}
                  tooltip={t('sidebar.openMenu')}
                >
                  <PanelLeft className="size-5" strokeWidth={1.5} />
                </SidebarMenuButton>
              </motion.li>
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
              <MessageCirclePlus className="size-4.5" />
              <span>{t('chatList.newChat')}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {items.map(item => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild tooltip={item.title} className="gap-3">
                <Link href={item.href}>
                  <item.icon className="size-4.5" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
