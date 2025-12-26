'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

interface RenameChatDialogProps {
  /** Whether the dialog is open */
  open: boolean
  /** Callback when the dialog open state changes */
  onOpenChange: (open: boolean) => void
  /** Initial title of the chat */
  initialTitle: string
  /** Callback when rename is confirmed with the new title */
  onConfirm: (newTitle: string) => Promise<void>
}

const MAX_TITLE_LENGTH = 200

/**
 * Dialog for renaming a chat
 * Includes input validation and character counter
 */
export const RenameChatDialog: React.FC<RenameChatDialogProps> = ({
  open,
  onOpenChange,
  initialTitle,
  onConfirm,
}) => {
  const t = useTranslations()
  const [newTitle, setNewTitle] = useState(initialTitle)

  // Reset title when dialog opens with new initialTitle
  useEffect(() => {
    if (open) {
      setNewTitle(initialTitle)
    }
  }, [open, initialTitle])

  const handleConfirm = async () => {
    if (!newTitle.trim()) return

    await onConfirm(newTitle)
    // Dialog will close automatically on success
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newTitle.trim()) {
      handleConfirm()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('chatList.renameDialog.title')}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="chat-title">{t('chatList.renameDialog.label')}</Label>
            <Input
              id="chat-title"
              autoFocus
              type="text"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_TITLE_LENGTH}
            />
            <p className="text-muted-foreground text-sm">{`${newTitle.length}/${MAX_TITLE_LENGTH} ${t('chatList.renameDialog.charactersHelper')}`}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('chatList.renameDialog.cancel')}
          </Button>
          <Button onClick={handleConfirm} disabled={!newTitle.trim()}>
            {t('chatList.renameDialog.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
