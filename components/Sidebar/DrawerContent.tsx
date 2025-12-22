'use client'

import React from 'react'
import { PanelRightOpen, CalendarDays, Heart } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useAuth } from '../../contexts/authContext'
import { ChatList } from '../ChatView/ChatList/ChatList'
import { NavItem } from './NavItem'
import { UserMenu } from './UserMenu'
import { AuthButtons } from './AuthButtons'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface DrawerContentProps {
  isExpanded: boolean
  toggleSidebar: () => void
  onItemClick?: () => void
  onChatSelect?: () => void
}

export const DrawerContent: React.FC<DrawerContentProps> = ({
  isExpanded,
  toggleSidebar,
  onItemClick,
  onChatSelect,
}) => {
  const t = useTranslations()
  const { user, loading } = useAuth()
  const router = useRouter()

  const handleNavigation = (path: string) => {
    router.push(path)
    onItemClick?.()
  }

  return (
    <div className="text-foreground flex h-full w-full flex-col px-3 py-2 text-sm leading-6">
      {/* Header */}
      {isExpanded && (
        <div className="flex min-h-16 items-center justify-between">
          <TooltipProvider>
            <img src="/assets/Xvago.png" alt="Xvago Logo" className="w-[100px]" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={toggleSidebar}
                  className="text-foreground h-10 w-10 cursor-pointer rounded-full"
                >
                  <PanelRightOpen className="size-5.25" strokeWidth={1.5} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>{t('sidebar.collapseMenu')}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* Navigation Items - Only show when logged in */}
      {user && (
        <div className="mb-2">
          <NavItem
            icon={<CalendarDays className="size-4.5" />}
            label={t('sidebar.myBookings')}
            onClick={() => handleNavigation('/my-bookings')}
            isExpanded={isExpanded}
          />
          <NavItem
            icon={<Heart className="size-4.5" />}
            label={t('sidebar.myFavorites')}
            onClick={() => handleNavigation('/my-favorites')}
            isExpanded={isExpanded}
          />
        </div>
      )}

      {/* Chat List */}
      <ChatList isExpanded={isExpanded} onChatSelect={onChatSelect} />
      {/* Authentication Section */}
      <div className="">
        {loading ? (
          <p className="text-muted-foreground px-2 text-xs">{t('sidebar.loading')}</p>
        ) : user ? (
          <UserMenu isExpanded={isExpanded} />
        ) : (
          <AuthButtons isExpanded={isExpanded} variant="sidebar" onAuthClick={onItemClick} />
        )}
      </div>
    </div>
  )
}
