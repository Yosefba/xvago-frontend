'use client'

import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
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
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('chatList.deleteDialog.title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('chatList.deleteDialog.description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => onOpenChange(false)}>
            {t('chatList.deleteDialog.cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className={buttonVariants({ variant: 'destructive' })}
          >
            {t('chatList.deleteDialog.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
