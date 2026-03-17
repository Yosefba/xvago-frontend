'use client'

import React from 'react'
import { MoreHorizontal, Settings, LogOut } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useAuth } from '../../contexts/authContext'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  openUserSettingsDialog,
  prefetchUserSettingsDialog,
} from '@/components/Profile/userSettingsDialogActions'

interface UserMenuProps {
  /** When true, shows full layout with name; when false, shows just avatar */
  isExpanded?: boolean
  /** Size variant for different contexts */
  size?: 'small' | 'medium'
  /** Additional styling */
  className?: string
  /** Optional parent action to run before opening settings */
  onBeforeOpenSettings?: () => void
}

export const UserMenu: React.FC<UserMenuProps> = ({
  isExpanded = true,
  size = 'small',
  className,
  onBeforeOpenSettings,
}) => {
  const t = useTranslations()
  const { user, logout } = useAuth()

  if (!user) return null

  const handleMenuOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      prefetchUserSettingsDialog()
    }
  }

  const handleOpenSettings = () => {
    onBeforeOpenSettings?.()
    openUserSettingsDialog()
  }

  const handleLogout = () => {
    logout()
  }

  // Size configurations
  const avatarSizeClass = isExpanded
    ? 'h-[30px] w-[30px]'
    : size === 'medium'
      ? 'h-8 w-8'
      : 'h-6 w-6'

  const avatarTextSize = isExpanded ? 'text-base' : size === 'medium' ? 'text-sm' : 'text-xs'

  const avatar = (
    <Avatar className={avatarSizeClass}>
      <AvatarFallback
        className={`bg-primary text-primary-foreground font-semibold ${avatarTextSize}`}
      >
        {(user.firstName || user.email || 'U').charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )

  return (
    <DropdownMenu onOpenChange={handleMenuOpenChange}>
      {isExpanded ? (
        // Expanded view: Full layout with avatar, name, and menu icon
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={`flex w-full items-center gap-3 rounded-lg py-6 ${className}`}
          >
            {avatar}
            <span className="text-foreground flex-1 truncate text-start text-sm font-medium">
              {user.firstName || user.email}
            </span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
      ) : (
        // Collapsed view: Just icon button with tooltip
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className={className}>
                  {avatar}
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>{t('sidebar.account')}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}

      <DropdownMenuContent align="start" className={isExpanded ? 'w-[228px]' : 'w-[200px]'}>
        <DropdownMenuItem onClick={handleOpenSettings}>
          <Settings className="me-2 h-4 w-4" />
          {t('auth.settings')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="me-2 h-4 w-4" />
          {t('auth.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
