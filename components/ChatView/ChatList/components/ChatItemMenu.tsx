'use client'

import { MoreVertical, Trash2, Edit3, Pin, PinOff } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Chat } from '@/types/chat'
import { cn } from '@/lib/utils'

interface ChatItemMenuProps {
  /** The chat this menu belongs to */
  chat: Chat
  /** Whether the menu is currently open */
  isOpen: boolean
  /** Callback when menu open state changes */
  onOpenChange: (open: boolean) => void
  /** Whether the parent chat item is selected */
  isSelected: boolean
  /** Callback when rename action is clicked */
  onRename: () => void
  /** Callback when pin/unpin action is clicked */
  onPin: () => void
  /** Callback when delete action is clicked */
  onDelete: () => void
}

/**
 * Dropdown menu for chat item actions (rename, pin, delete)
 * Includes gradient overlay effect and tooltip
 */
export const ChatItemMenu: React.FC<ChatItemMenuProps> = ({
  chat,
  isOpen,
  onOpenChange,
  isSelected,
  onRename,
  onPin,
  onDelete,
}) => {
  const t = useTranslations()

  return (
    <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
      <DropdownMenu open={isOpen} onOpenChange={onOpenChange}>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <div className="relative flex items-center">
                  {/* Gradient fade overlay */}
                  <div
                    className={cn(
                      'pointer-events-none absolute -left-12 h-full w-24',
                      'to-accent via-accent bg-gradient-to-r from-transparent',
                      'transition-all duration-200 ease-out',
                      isSelected || isOpen
                        ? 'opacity-100'
                        : 'opacity-0 group-hover/chat-item:opacity-100'
                    )}
                  />

                  <Button
                    variant="secondary"
                    size="icon"
                    className={cn(
                      'relative z-10 h-8 w-8 rounded-full',
                      'transition-all duration-200',
                      'bg-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700',
                      isSelected || isOpen
                        ? 'opacity-100'
                        : 'opacity-0 group-hover/chat-item:opacity-100'
                    )}
                    onClick={e => {
                      e.stopPropagation()
                    }}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>{t('chatList.moreOptions')}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <DropdownMenuContent align="end" className="w-36" onClick={e => e.stopPropagation()}>
          <DropdownMenuItem
            onClick={e => {
              e.stopPropagation()
              onRename()
            }}
          >
            <Edit3 className="h-4 w-4" />
            <span className="text-sm font-medium">{t('chatList.contextMenu.rename')}</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={e => {
              e.stopPropagation()
              onPin()
            }}
          >
            {chat.isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
            <span className="text-sm font-medium">
              {chat.isPinned ? t('chatList.contextMenu.unpin') : t('chatList.contextMenu.pin')}
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            onClick={e => {
              e.stopPropagation()
              onDelete()
            }}
          >
            <Trash2 className="h-4 w-4" />
            <span className="text-sm font-medium">{t('chatList.contextMenu.delete')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
