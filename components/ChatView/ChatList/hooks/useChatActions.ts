import { useState, useCallback } from 'react'
import { Chat } from '@/types/chat'
import { useChat } from '@/contexts/ChatContext'
import { useTranslations } from 'next-intl'

interface UseChatActionsReturn {
  // Delete
  deleteConfirmOpen: boolean
  chatToDelete: Chat | null
  handleDeleteChat: (chat: Chat) => void
  confirmDelete: () => Promise<void>
  cancelDelete: () => void

  // Rename
  renameDialogOpen: boolean
  chatToRename: Chat | null
  handleRenameChat: (chat: Chat) => void
  confirmRename: (newTitle: string) => Promise<void>
  cancelRename: () => void

  // Pin
  handlePinChat: (chat: Chat) => Promise<void>

  // Error
  error: string | null
  showErrorSnack: boolean
  hideError: () => void
}

/**
 * Custom hook to handle chat actions (pin, delete, rename)
 * Encapsulates state management for dialogs and error handling
 */
export const useChatActions = (): UseChatActionsReturn => {
  const t = useTranslations()
  const { pinChat, deleteChat, renameChat } = useChat()

  // Error state
  const [error, setError] = useState<string | null>(null)
  const [showErrorSnack, setShowErrorSnack] = useState(false)

  // Delete state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [chatToDelete, setChatToDelete] = useState<Chat | null>(null)

  // Rename state
  const [renameDialogOpen, setRenameDialogOpen] = useState(false)
  const [chatToRename, setChatToRename] = useState<Chat | null>(null)

  // Delete handlers
  const handleDeleteChat = useCallback((chat: Chat) => {
    setChatToDelete(chat)
    setDeleteConfirmOpen(true)
  }, [])

  const confirmDelete = useCallback(async () => {
    if (!chatToDelete) return

    try {
      await deleteChat(chatToDelete.id)
      setDeleteConfirmOpen(false)
      setChatToDelete(null)
    } catch (err) {
      console.error('Failed to delete chat', err)
      setError(t('chatList.errors.deleteFailed'))
      setShowErrorSnack(true)
    }
  }, [chatToDelete, deleteChat, t])

  const cancelDelete = useCallback(() => {
    setDeleteConfirmOpen(false)
    setChatToDelete(null)
  }, [])

  // Rename handlers
  const handleRenameChat = useCallback((chat: Chat) => {
    setChatToRename(chat)
    setRenameDialogOpen(true)
  }, [])

  const confirmRename = useCallback(
    async (newTitle: string) => {
      if (!chatToRename || !newTitle.trim()) return

      try {
        await renameChat(chatToRename.id, newTitle.trim())
        setRenameDialogOpen(false)
        setChatToRename(null)
      } catch (err) {
        console.error('Failed to rename chat', err)
        setError(t('chatList.errors.renameFailed'))
        setShowErrorSnack(true)
      }
    },
    [chatToRename, renameChat, t]
  )

  const cancelRename = useCallback(() => {
    setRenameDialogOpen(false)
    setChatToRename(null)
  }, [])

  // Pin handler
  const handlePinChat = useCallback(
    async (chat: Chat) => {
      const newPinStatus = !chat.isPinned

      try {
        await pinChat(chat.id, newPinStatus)
      } catch (err) {
        console.error('Failed to pin/unpin chat', err)
        setError(newPinStatus ? t('chatList.errors.pinFailed') : t('chatList.errors.unpinFailed'))
        setShowErrorSnack(true)
      }
    },
    [pinChat, t]
  )

  // Error handlers
  const hideError = useCallback(() => {
    setShowErrorSnack(false)
  }, [])

  return {
    // Delete
    deleteConfirmOpen,
    chatToDelete,
    handleDeleteChat,
    confirmDelete,
    cancelDelete,

    // Rename
    renameDialogOpen,
    chatToRename,
    handleRenameChat,
    confirmRename,
    cancelRename,

    // Pin
    handlePinChat,

    // Error
    error,
    showErrorSnack,
    hideError,
  }
}
