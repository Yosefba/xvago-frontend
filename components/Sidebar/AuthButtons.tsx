'use client'

import React from 'react'
import { LogIn } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/authContext'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface AuthButtonsProps {
  /** When true, shows full buttons; when false, shows icon only */
  isExpanded?: boolean
  /** Variant: 'sidebar' for sidebar layout, 'topbar' for topbar layout */
  variant?: 'sidebar' | 'topbar'
  /** Callback after auth action */
  onAuthClick?: () => void
  /** Additional styling for wrapper element (variant-dependent) */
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
  className,
}) => {
  const t = useTranslations()
  const { openAuthModal } = useAuth()

  const handleAuthClick = () => {
    openAuthModal()
    onAuthClick?.()
  }

  // Sidebar variant
  if (variant === 'sidebar') {
    if (isExpanded) {
      return (
        <Button
          variant="ghost"
          onClick={handleAuthClick}
          className="my-1 w-full justify-start px-3 py-2"
        >
          <LogIn className="mr-2 h-4 w-4" />
          {t('auth.loginSignup')}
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
              onClick={handleAuthClick}
              className="text-muted-foreground self-center"
            >
              <LogIn className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>{t('auth.loginSignup')}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  // Topbar variant (desktop)
  return (
    <div className={cn('border-border bg-card flex rounded-full border p-1 shadow-sm', className)}>
      <Button
        variant="ghost"
        onClick={handleAuthClick}
        className="rounded-full px-4 py-1 text-sm font-medium"
      >
        {t('auth.login')}
      </Button>
      <Button
        variant="ghost"
        onClick={handleAuthClick}
        className="rounded-full px-4 py-1 text-sm font-medium"
      >
        {t('auth.signUpFree')}
      </Button>
    </div>
  )
}
