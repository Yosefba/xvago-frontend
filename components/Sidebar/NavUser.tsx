'use client'

import React from 'react'
import { MoreHorizontal, Settings, LogOut, LogIn } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { prefetchUserSettingsDialog } from '@/components/Profile/userSettingsDialogActions'

interface NavUserProps {
  user: { firstName?: string; email?: string } | null
  loading: boolean
  isCollapsed: boolean
  onOpenSettings: () => void
  onLogout: () => void
  onOpenAuthModal: () => void
}

export function NavUser({
  user,
  loading,
  isCollapsed,
  onOpenSettings,
  onLogout,
  onOpenAuthModal,
}: NavUserProps) {
  const t = useTranslations()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {loading ? (
          <div className="text-muted-foreground px-2 text-xs group-data-[collapsible=icon]:hidden">
            {t('sidebar.loading')}
          </div>
        ) : user ? (
          <UserMenuButton
            user={user}
            isCollapsed={isCollapsed}
            onOpenSettings={onOpenSettings}
            onLogout={onLogout}
          />
        ) : (
          <SidebarMenuButton
            onClick={() => onOpenAuthModal()}
            tooltip={t('auth.loginSignup')}
            className="gap-3"
          >
            <LogIn className="size-4" />
            <span>{t('auth.loginSignup')}</span>
          </SidebarMenuButton>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

interface UserMenuButtonProps {
  user: { firstName?: string; email?: string }
  isCollapsed: boolean
  onOpenSettings: () => void
  onLogout: () => void
}

function UserMenuButton({ user, isCollapsed, onOpenSettings, onLogout }: UserMenuButtonProps) {
  const t = useTranslations()

  const handleMenuOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      prefetchUserSettingsDialog()
    }
  }

  const avatar = (
    <Avatar className="size-8">
      <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
        {(user.firstName ?? user.email ?? 'U').charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )

  return (
    <DropdownMenu onOpenChange={handleMenuOpenChange}>
      <DropdownMenuTrigger asChild className="px-1 group-data-[collapsible=icon]:px-1!">
        <SidebarMenuButton
          tooltip={t('sidebar.account')}
          className="data-[state=open]:bg-sidebar-accent gap-3"
        >
          {avatar}
          <span className="truncate">{user.firstName ?? user.email}</span>
          {!isCollapsed && <MoreHorizontal className="ms-auto size-4" />}
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-[200px]">
        <DropdownMenuItem onClick={onOpenSettings}>
          <Settings className="me-2 size-4" />
          {t('auth.settings')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onLogout}>
          <LogOut className="me-2 size-4" />
          {t('auth.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
