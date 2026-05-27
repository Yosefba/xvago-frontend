'use client'

import { useState } from 'react'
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
      <DialogContent
        key={initialTitle}
        className="max-w-[380px] gap-5 rounded-[24px] border-0 bg-popover p-6 shadow-xl sm:max-w-[380px]"
      >
        <DialogHeader className="gap-3 text-left">
          <DialogTitle className="text-base leading-6 font-semibold text-popover-foreground">
            {t('chatList.renameDialog.title')}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="chat-title" className="text-sm font-medium text-foreground">
              {t('chatList.renameDialog.label')}
            </Label>
            <Input
              id="chat-title"
              autoFocus
              type="text"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_TITLE_LENGTH}
              className="h-10 rounded-xl bg-background text-sm shadow-none"
            />
            <p className="text-muted-foreground text-xs leading-4">{`${newTitle.length}/${MAX_TITLE_LENGTH} ${t('chatList.renameDialog.charactersHelper')}`}</p>
          </div>
        </div>
        <DialogFooter className="flex-row justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9 rounded-full border-border bg-background px-4 text-sm font-normal text-foreground shadow-none hover:bg-accent"
          >
            {t('chatList.renameDialog.cancel')}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!newTitle.trim()}
            className="h-9 rounded-full px-5 text-sm font-semibold shadow-none"
          >
            {t('chatList.renameDialog.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
