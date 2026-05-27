'use client'

import { useTranslations } from 'next-intl'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface DeleteChatDialogProps {
  /** Whether the dialog is open */
  open: boolean
  /** Callback when the dialog open state changes */
  onOpenChange: (open: boolean) => void
  /** Title of the chat to be deleted (for display) */
  chatTitle?: string
  /** Callback when delete is confirmed */
  onConfirm: () => Promise<void>
}

/**
 * Confirmation dialog for deleting a chat
 * Uses AlertDialog for destructive actions
 */
export const DeleteChatDialog: React.FC<DeleteChatDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  const t = useTranslations()

  const handleConfirm = async () => {
    await onConfirm()
    // Dialog will close automatically on success, or stay open on error
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-[380px] gap-5 rounded-[24px] border-0 bg-popover p-6 shadow-xl sm:max-w-[380px]">
        <AlertDialogHeader className="gap-3 text-left">
          <AlertDialogTitle className="text-base leading-6 font-semibold text-popover-foreground">
            {t('chatList.deleteDialog.title')}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground text-sm leading-5">
            {t('chatList.deleteDialog.description')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row justify-end gap-2">
          <AlertDialogCancel
            onClick={() => onOpenChange(false)}
            className="mt-0 h-9 rounded-full border-border bg-background px-4 text-sm font-normal text-foreground shadow-none hover:bg-accent"
          >
            {t('chatList.deleteDialog.cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className="h-9 rounded-full bg-destructive px-5 text-sm font-semibold !text-white shadow-none hover:bg-destructive/90 hover:!text-white focus-visible:ring-destructive/30"
          >
            {t('chatList.deleteDialog.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
