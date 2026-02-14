'use client'

import React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { TbAlignJustified, TbMessageCirclePlus } from 'react-icons/tb'
import { useRouter } from '@/i18n/routing'
import { useAuth } from '../../contexts/authContext'
import { useOptionalChat } from '../../hooks/use-optional-chat'
import { UserMenu } from './UserMenu'
import { AuthButtons } from './AuthButtons'
import { SearchPreviewWidget } from '../SearchWidget/SearchPreviewWidget'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useSidebar } from '@/components/ui/sidebar'
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight'
import { useTopBarStore } from '@/stores/topBarStore'
import { cn } from '@/lib/utils'
import { getDirection } from '@/i18n/shared'

interface TopBarProps {
  /** Title to display in the center */
  title?: string
  /** Additional CSS classes */
  className?: string
}

export const TopBar: React.FC<TopBarProps> = ({ title, className }) => {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const { user, loading } = useAuth()
  const { toggleSidebar, isMobile } = useSidebar()
  const { isKeyboardOpen } = useKeyboardHeight()
  const customAction = useTopBarStore(state => state.customAction)
  const isRTL = getDirection(locale) === 'rtl'
  const tooltipSide = isRTL ? 'left' : 'right'

  // Get optional chat context
  const { deselectChat } = useOptionalChat()

  const handleNewChat = () => {
    deselectChat?.()
    router.push('/')
  }

  return (
    <TooltipProvider>
      <header
        className={cn(
          'bg-background md:bg-sidebar z-40 flex h-[var(--header-height)] items-center md:px-3',
          isMobile && isKeyboardOpen ? 'fixed inset-x-0 top-0' : 'sticky top-0',
          className
        )}
      >
        <div className="mx-auto flex h-full w-full items-center gap-2 px-2 md:px-0">
          {/* Left: Logo/Menu toggle */}
          {isMobile && (
            <div className="flex items-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={toggleSidebar}
                    aria-label="open drawer"
                    className="rounded-full bg-transparent p-0 hover:bg-transparent"
                  >
                    <TbAlignJustified className="size-5.25" strokeWidth={1.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side={tooltipSide}>{t('sidebar.menu')}</TooltipContent>
              </Tooltip>
            </div>
          )}

          {/* Placeholder for centering content */}
          {!isMobile && (
            <div
              className={cn(
                'ms-auto flex items-center justify-end',
                'min-w-[140px]',
                'transition-opacity duration-300 ease-out',
                loading ? 'pointer-events-none opacity-0' : 'opacity-100'
              )}
              aria-busy={loading}
              aria-live="polite"
            ></div>
          )}
          {/* Center: Title or Search Widget */}
          <div className="flex min-w-0 flex-1 items-center justify-center text-center">
            {title ? (
              <h1 className="text-foreground truncate overflow-hidden text-lg leading-tight font-semibold tracking-tight whitespace-nowrap">
                {title}
              </h1>
            ) : (
              <div className="flex w-full items-center justify-center py-1">
                <div className="w-full max-w-[800px] px-0">
                  <SearchPreviewWidget size={isMobile ? 'mobile-compact' : 'medium'} />
                </div>
              </div>
            )}
          </div>

          {/* Mobile: New chat button or Custom Action */}
          {isMobile && (
            <div className="ms-auto flex items-center">
              {customAction ? (
                customAction
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={handleNewChat}
                      aria-label={t('sidebar.newChat')}
                      className="rounded-full bg-transparent"
                    >
                      <TbMessageCirclePlus className="size-5.25" strokeWidth={1.5} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side={tooltipSide}>{t('sidebar.newChat')}</TooltipContent>
                </Tooltip>
              )}
            </div>
          )}

          {/* Desktop: Authentication section */}
          {!isMobile && (
            <>
              <div
                className={cn(
                  'ms-auto flex items-center justify-end',
                  'min-w-[100px]',
                  'transition-opacity duration-300 ease-out',
                  loading ? 'pointer-events-none opacity-0' : 'opacity-100'
                )}
                aria-busy={loading}
                aria-live="polite"
              >
                {user ? (
                  <UserMenu isExpanded={false} size="medium" />
                ) : (
                  <AuthButtons variant="topbar" />
                )}
              </div>
            </>
          )}
        </div>
      </header>
    </TooltipProvider>
  )
}
