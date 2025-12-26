'use client'

import { MessageCirclePlus, PanelLeft } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
import { NAVIGATION_ITEMS } from '@/lib/constants/navigation'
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

  const itemVariants = {
    expanded: { opacity: 1, y: 0 },
    collapsed: { opacity: 0.85, y: 6 },
  }

  const textVariants = {
    expanded: { opacity: 1, y: 0, filter: 'blur(0px)' },
    collapsed: { opacity: 0, y: -6, filter: 'blur(4px)' },
  }

  // Filter items based on auth requirements
  const items = user ? NAVIGATION_ITEMS.filter(item => !item.requiresAuth || user) : []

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
                transition={{ duration: 0.16, ease: 'easeOut' }}
                style={{ overflow: 'hidden' }}
              >
                <SidebarMenuButton
                  type="button"
                  onClick={onToggleSidebar}
                  tooltip={t('sidebar.openMenu')}
                >
                  <PanelLeft />
                </SidebarMenuButton>
              </motion.li>
            ) : null}
          </AnimatePresence>

          {/* New Chat Button */}
          <SidebarMenuItem>
            <motion.div
              layout
              variants={itemVariants}
              animate={isCollapsed ? 'collapsed' : 'expanded'}
              initial={false}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <SidebarMenuButton
                type="button"
                onClick={onNewChat}
                tooltip={t('chatList.newChat')}
                className="gap-3"
              >
                <MessageCirclePlus className="size-4.5" />
                <AnimatePresence initial={false} mode="popLayout">
                  {!isCollapsed && (
                    <motion.span
                      key="new-chat-label"
                      variants={textVariants}
                      initial="collapsed"
                      animate="expanded"
                      exit="collapsed"
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      className="inline-flex"
                    >
                      {t('chatList.newChat')}
                    </motion.span>
                  )}
                </AnimatePresence>
              </SidebarMenuButton>
            </motion.div>
          </SidebarMenuItem>

          {items.map(item => (
            <SidebarMenuItem key={item.href}>
              <motion.div
                layout
                variants={itemVariants}
                animate={isCollapsed ? 'collapsed' : 'expanded'}
                initial={false}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <SidebarMenuButton asChild tooltip={t(item.title)} className="gap-3">
                  <Link href={item.href}>
                    <item.icon />
                    <AnimatePresence initial={false} mode="popLayout">
                      {!isCollapsed && (
                        <motion.span
                          key={`${item.href}-label`}
                          variants={textVariants}
                          initial="collapsed"
                          animate="expanded"
                          exit="collapsed"
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="inline-flex"
                        >
                          {t(item.title)}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </Link>
                </SidebarMenuButton>
              </motion.div>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
