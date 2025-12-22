'use client'

import React from 'react'
import { TbAlignJustified, TbMessageCirclePlus } from 'react-icons/tb'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useAuth } from '../../contexts/authContext'
import { UserMenu } from './UserMenu'
import { AuthButtons } from './AuthButtons'
import { SearchPreviewWidget } from '../SearchWidget/SearchPreviewWidget'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useMediaQuery } from '../../hooks/useMediaQuery'

interface TopBarProps {
  /** Title to display in the center */
  title?: string
  /** Handler for sidebar toggle */
  onMenuToggle: () => void
  /** Handler for new chat action */
  onNewChat?: () => void
}

export const TopBar: React.FC<TopBarProps> = ({ title, onMenuToggle, onNewChat }) => {
  const t = useTranslations()
  const router = useRouter()
  const { user, loading } = useAuth()
  const isMobile = useMediaQuery('(max-width: 639px)')

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat()
    } else {
      router.push('/')
    }
  }

  return (
    <TooltipProvider>
      <header className="bg-background border-border fixed top-0 right-0 left-0 z-40 border-b md:px-3 md:py-1">
        <div className="mx-auto flex min-h-[68px] items-center gap-2 px-2 md:px-0">
          {/* Left: Logo/Menu toggle */}
          {!isMobile ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={onMenuToggle}
                  className="text-foreground cursor-pointer rounded-full bg-transparent p-0 hover:bg-transparent"
                >
                  <Image
                    src="/assets/Xvago-X.svg"
                    alt="Xvago Logo"
                    width={50}
                    height={50}
                    className="block"
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">{t('sidebar.openMenu')}</TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={onMenuToggle}
                  aria-label="open drawer"
                  className="rounded-full bg-transparent p-0 hover:bg-transparent"
                >
                  <TbAlignJustified className="size-5.25" strokeWidth={1.5} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">{t('sidebar.menu')}</TooltipContent>
            </Tooltip>
          )}

          {/* Desktop: Menu & New chat controls */}
          {!isMobile && (
            <div className="bg-card border-border flex items-center gap-1 rounded-full border p-1 shadow-sm">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    onClick={onMenuToggle}
                    className="text-foreground h-8 w-8 rounded-full bg-transparent p-0"
                  >
                    <TbAlignJustified className="size-5.25" strokeWidth={1.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">{t('sidebar.menu')}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    size={'icon'}
                    onClick={handleNewChat}
                    className="text-foreground h-8 w-8 rounded-full bg-transparent"
                  >
                    <TbMessageCirclePlus className="size-5.25" strokeWidth={1.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">{t('sidebar.newChat')}</TooltipContent>
              </Tooltip>
            </div>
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

          {/* Mobile: New chat button */}
          {isMobile && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={handleNewChat}
                  className="ml-auto rounded-full bg-transparent"
                >
                  <TbMessageCirclePlus className="size-5.25" strokeWidth={1.5} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">{t('sidebar.newChat')}</TooltipContent>
            </Tooltip>
          )}

          {/* Desktop: Authentication section */}
          {!isMobile && (
            <>
              {loading ? (
                <div className="ml-auto">
                  <span className="text-muted-foreground text-sm">{t('sidebar.loading')}</span>
                </div>
              ) : user ? (
                <div className="mr-1 ml-auto">
                  <UserMenu isExpanded={false} size="medium" />
                </div>
              ) : (
                <AuthButtons variant="topbar" />
              )}
            </>
          )}
        </div>
      </header>
    </TooltipProvider>
  )
}
