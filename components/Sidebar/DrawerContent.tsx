'use client'

import React from 'react'
import { MessageCirclePlus, PanelLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useAuth } from '../../contexts/authContext'
import { useOptionalChat } from '@/hooks/use-optional-chat'
import { NAVIGATION_ITEMS } from '@/lib/constants/navigation'
import { ChatList } from '../ChatView/ChatList/ChatList'
import { NavItem } from './NavItem'
import { UserMenu } from './UserMenu'
import { AuthButtons } from './AuthButtons'
import { Button } from '@/components/ui/button'
import { useSidebar } from '@/components/ui/sidebar'

export const DrawerContent: React.FC = () => {
  const t = useTranslations()
  const { user, loading } = useAuth()
  const router = useRouter()
  const { setOpenMobile, isMobile } = useSidebar()
  const { deselectChat } = useOptionalChat()

  const handleClose = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const handleNavigation = (path: string) => {
    router.push(path)
    handleClose()
  }

  const handleNewChat = () => {
    deselectChat?.()
    handleClose()
  }

  return (
    <div className="text-foreground flex h-full w-full flex-col px-3 py-2 text-sm leading-6">
      {/* Header */}
      <div className="flex min-h-16 items-center justify-between">
        <img src="/assets/Xvago.png" alt="Xvago Logo" className="w-[100px]" />
        <Button variant="ghost" size="icon" onClick={handleClose} className="text-foreground">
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
          {NAVIGATION_ITEMS.filter(item => !item.requiresAuth || user).map(item => (
            <NavItem
              key={item.href}
              icon={<item.icon className="size-4.5" />}
              label={t(item.title)}
              onClick={() => handleNavigation(item.href)}
            />
          ))}
        </div>
      )}

      {/* Chat List */}
      <ChatList onChatSelect={handleClose} />

      {/* Authentication Section */}
      <div className="">
        {loading ? (
          <p className="text-muted-foreground px-2 text-xs">{t('sidebar.loading')}</p>
        ) : user ? (
          <UserMenu />
        ) : (
          <AuthButtons variant="sidebar" onAuthClick={handleClose} />
        )}
      </div>
    </div>
  )
}
