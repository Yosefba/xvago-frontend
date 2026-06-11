'use client'

import { PanelLeft, PanelRight } from 'lucide-react'
import { TbMessageCirclePlus } from 'react-icons/tb'
import { AnimatePresence, m } from 'framer-motion'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
import { SIDEBAR_CONFIG } from '@/lib/animations/sidebar'
import { NAVIGATION_ITEMS } from '@/lib/constants/navigation'
import { getDirection } from '@/i18n/shared'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { SIDEBAR_ICON_STROKE, sidebarLeadingSlotClass, sidebarRowClass } from './sidebarLayout'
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
  const prefersReducedMotion = useReducedMotion()
  const labelDurationMs = prefersReducedMotion ? 10 : 300
  const labelOffsetPx = isRTL ? 6 : -6

  const getLabelStyle = (expandDelayMs: number, expandedMaxWidth = '12rem') => {
    const transitionDelayMs = isCollapsed || prefersReducedMotion ? 0 : expandDelayMs
    return {
      maxWidth: isCollapsed ? '0px' : expandedMaxWidth,
      opacity: isCollapsed ? 0 : 1,
      filter: isCollapsed ? 'blur(4px)' : 'blur(0px)',
      transform: `translateX(${isCollapsed ? labelOffsetPx : 0}px)`,
      transitionProperty: 'max-width, opacity, transform, filter',
      transitionDuration: `${labelDurationMs}ms`,
      transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
      transitionDelay: `${transitionDelayMs}ms`,
    } as const
  }

  // Filter items based on auth requirements
  const items = NAVIGATION_ITEMS.filter(
    item => (item.enabled ?? true) && (!item.requiresAuth || user)
  )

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
                  aria-label={t('sidebar.openMenu')}
                  tooltip={t('sidebar.openMenu')}
                  className={`${sidebarRowClass} group-data-[collapsible=icon]:[&>span:last-child]:!flex`}
                >
                  <span className={sidebarLeadingSlotClass}>
                    {isRTL ? (
                      <PanelRight strokeWidth={SIDEBAR_ICON_STROKE} />
                    ) : (
                      <PanelLeft strokeWidth={SIDEBAR_ICON_STROKE} />
                    )}
                  </span>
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
              className={sidebarRowClass}
            >
              <span className={sidebarLeadingSlotClass}>
                <TbMessageCirclePlus strokeWidth={SIDEBAR_ICON_STROKE} />
              </span>
              <div
                className="min-w-0 overflow-hidden whitespace-nowrap"
                style={getLabelStyle(40, '10rem')}
              >
                <span className="block truncate">{t('chatList.newChat')}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {items.map((item, index) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild tooltip={t(item.title)} className={sidebarRowClass}>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    <span className={sidebarLeadingSlotClass}>
                      <item.icon strokeWidth={SIDEBAR_ICON_STROKE} />
                    </span>
                    <div
                      className="min-w-0 overflow-hidden whitespace-nowrap"
                      style={getLabelStyle(Math.min(40 + index * 25, 140))}
                    >
                      <span className="block truncate">{t(item.title)}</span>
                    </div>
                  </a>
                ) : (
                  <Link href={item.href}>
                    <span className={sidebarLeadingSlotClass}>
                      <item.icon strokeWidth={SIDEBAR_ICON_STROKE} />
                    </span>
                    <div
                      className="min-w-0 overflow-hidden whitespace-nowrap"
                      style={getLabelStyle(Math.min(40 + index * 25, 140))}
                    >
                      <span className="block truncate">{t(item.title)}</span>
                    </div>
                  </Link>
                )}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
