'use client'

import React from 'react'
import { CalendarDays, Heart, MessageCirclePlus, PanelLeft, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useAuth } from '../../contexts/authContext'
import { useChat } from '../../contexts/ChatContext'
import { ChatList } from '../ChatView/ChatList/ChatList'
import { NavItem } from './NavItem'
import { UserMenu } from './UserMenu'
import { AuthButtons } from './AuthButtons'
import { Button } from '@/components/ui/button'

interface DrawerContentProps {
  onItemClick?: () => void
  onChatSelect?: () => void
}

export const DrawerContent: React.FC<DrawerContentProps> = ({ onItemClick, onChatSelect }) => {
  const t = useTranslations()
  const { user, loading } = useAuth()
  const router = useRouter()

  // Make chat context optional
  let deselectChat: (() => void) | undefined
  try {
    const chatContext = useChat()
    deselectChat = chatContext.deselectChat
  } catch {
    // No ChatProvider, that's ok
  }

  const handleNavigation = (path: string) => {
    router.push(path)
    onItemClick?.()
  }

  const handleNewChat = () => {
    deselectChat?.()
    onItemClick?.()
  }

  return (
    <div className="text-foreground flex h-full w-full flex-col px-3 py-2 text-sm leading-6">
      {/* Header */}
      <div className="flex min-h-16 items-center justify-between">
        <img src="/assets/Xvago.png" alt="Xvago Logo" className="w-[100px]" />
        <Button variant="ghost" size="icon" onClick={onItemClick} className="text-foreground">
          <PanelLeft className="size-5" strokeWidth={1.5} />
        </Button>
      </div>

      {/* New Chat Button */}
      <Button
        onClick={handleNewChat}
        variant="secondary"
        className="mb-2 h-10 w-full rounded-xl border shadow-sm"
      >
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          <MessageCirclePlus size={18} />
          {t('chatList.newChat')}
        </span>
      </Button>

      {/* Navigation Items - Only show when logged in */}
      {user && (
        <div className="mb-2">
          <NavItem
            icon={<CalendarDays className="size-4.5" />}
            label={t('sidebar.myBookings')}
            onClick={() => handleNavigation('/my-bookings')}
          />
          <NavItem
            icon={<Heart className="size-4.5" />}
            label={t('sidebar.myFavorites')}
            onClick={() => handleNavigation('/my-favorites')}
          />
        </div>
      )}

      {/* Chat List */}
      <ChatList isExpanded={true} onChatSelect={onChatSelect} />

      {/* Authentication Section */}
      <div className="">
        {loading ? (
          <p className="text-muted-foreground px-2 text-xs">{t('sidebar.loading')}</p>
        ) : user ? (
          <UserMenu />
        ) : (
          <AuthButtons variant="sidebar" onAuthClick={onItemClick} />
        )}
      </div>
    </div>
  )
}
