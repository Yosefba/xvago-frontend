'use client'

import React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Menu, Settings, UserRound } from 'lucide-react'
import { useAuth } from '@/contexts/authContext'
import { getDirection } from '@/i18n/shared'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import {
  openUserSettingsDialog,
  prefetchUserSettingsDialog,
} from '@/components/Profile/userSettingsDialogActions'

interface AuthButtonsProps {
  isExpanded?: boolean
  variant?: 'sidebar' | 'topbar'
  onAuthClick?: () => void
  onSettingsClick?: () => void
  guestAction?: 'auth' | 'settings'
  className?: string
}

export function AuthButtonsTopbarSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('border-border bg-card flex rounded-full border', className)}>
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </div>
  )
}

export const AuthButtons: React.FC<AuthButtonsProps> = ({
  isExpanded = true,
  variant = 'sidebar',
  onAuthClick,
  onSettingsClick,
  guestAction = 'auth',
  className,
}) => {
  const t = useTranslations()
  const locale = useLocale()
  const { openAuthModal } = useAuth()
  const isRTL = getDirection(locale) === 'rtl'
  const tooltipSide = isRTL ? 'left' : 'right'

  const handleAuthClick = () => {
    openAuthModal()
    onAuthClick?.()
  }

  const handleSettingsClick = () => {
    if (onSettingsClick) {
      onSettingsClick()
      return
    }

    openUserSettingsDialog()
  }

  const handleSidebarGuestClick = () => {
    if (guestAction === 'settings') {
      handleSettingsClick()
      return
    }

    handleAuthClick()
  }

  if (variant === 'sidebar') {
    if (isExpanded) {
      return (
        <Button
          variant="ghost"
          onClick={handleSidebarGuestClick}
          className="my-1 w-full justify-start px-3 py-2"
        >
          <UserRound className="me-2 h-4 w-4" />
          {t('auth.signIn')}
        </Button>
      )
    }

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSidebarGuestClick}
              className="text-muted-foreground self-center"
            >
              <UserRound className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side={tooltipSide}>
            <p>{t('auth.signIn')}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return (
    <DropdownMenu
      onOpenChange={nextOpen => {
        if (nextOpen) {
          prefetchUserSettingsDialog()
        }
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className={cn('rounded-full', className)}
          aria-label={t('sidebar.menu')}
        >
          <Menu className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[180px]">
        <DropdownMenuItem onClick={handleAuthClick}>
          <UserRound className="me-2 h-4 w-4" />
          {t('auth.signIn')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSettingsClick}>
          <Settings className="me-2 h-4 w-4" />
          {t('auth.settings')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
