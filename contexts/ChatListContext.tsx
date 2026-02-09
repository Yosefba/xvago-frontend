'use client'

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useEffect,
  useMemo,
  Dispatch,
  SetStateAction,
} from 'react'
import { Chat } from '../types/chat'
import { useRouter } from '@/i18n/routing'
import { useParams } from 'next/navigation'
import { useAuth } from './authContext'
import { chatApi } from '../lib/api/chat'

interface ChatListContextProps {
  chats: Chat[]
  setChats: Dispatch<SetStateAction<Chat[]>>
  selectedChat?: Chat
  chatId: string | undefined
  selectChat: (chat: Chat) => void
  deselectChat: () => void
  createAndSelectNewChat: () => Promise<string>
  pinChat: (chatId: string, isPinned: boolean) => Promise<void>
  deleteChat: (chatId: string) => Promise<void>
  renameChat: (chatId: string, title: string) => Promise<void>
  isChatSelected: boolean
}

const ChatListContext = createContext<ChatListContextProps | undefined>(undefined)

export const ChatListProvider: React.FC<{ children: ReactNode; defer?: boolean }> = ({
  children,
  defer = false,
}) => {
  const params = useParams()
  const chatId = params?.chatId as string | undefined

  const [chats, setChats] = useState<Chat[]>([])

  const router = useRouter()
  const { user } = useAuth()

  // Derive selectedChat from chatId and chats - URL is the single source of truth
  const selectedChat = useMemo(() => {
    if (!chatId) return undefined

    const chat = chats.find(c => c.id === chatId)

    // If chat is not in user's chats, it might be a public/shared chat (only for non-logged-in users)
    if (!chat && !user?.id) {
      return {
        id: chatId,
        title: '',
        createdAt: new Date().toISOString(),
        finishedAt: '',
        isPinned: false,
      }
    }

    return chat
  }, [chatId, chats, user?.id])

  const selectChat = useCallback(
    (chat: Chat) => {
      router.push(`/chats/${chat.id}`)
    },
    [router]
  )

  const createAndSelectNewChat = useCallback(async (): Promise<string> => {
    const newChat = await chatApi.createChat()
    setChats(prev => [...prev, newChat])
    router.push(`/chats/${newChat.id}`)
    return newChat.id
  }, [router])

  // Load chats when user logs in, clear when user logs out
  useEffect(() => {
    if (!user) {
      setChats([])
      return
    }

    const loadChats = async () => {
      try {
        const userChats = await chatApi.listUserChats()
        setChats(userChats)
      } catch (err) {
        console.error('Failed to load chats', err)
      }
    }
    if (!defer) {
      loadChats()
      return
    }

    let cancelled = false
    const run = () => {
      if (!cancelled) {
        loadChats()
      }
    }

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 2000 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(id)
      }
    }

    const timeout = window.setTimeout(run, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [user?.id, defer])

  const deselectChat = useCallback(() => {
    router.push('/')
  }, [router])

  const pinChat = useCallback(async (chatId: string, isPinned: boolean) => {
    try {
      await chatApi.togglePinChat(chatId, isPinned)
      setChats(prev => prev.map(chat => (chat.id === chatId ? { ...chat, isPinned } : chat)))
    } catch (error) {
      console.error('Failed to pin/unpin chat', error)
      throw error
    }
  }, [])

  const deleteChat = useCallback(
    async (chatIdToDelete: string) => {
      try {
        await chatApi.deleteChat(chatIdToDelete)
        setChats(prev => prev.filter(chat => chat.id !== chatIdToDelete))
        if (chatId === chatIdToDelete) {
          deselectChat()
        }
      } catch (error) {
        console.error('Failed to delete chat', error)
        throw error
      }
    },
    [chatId, deselectChat]
  )

  const renameChat = useCallback(async (chatId: string, title: string) => {
    try {
      await chatApi.renameChat(chatId, title)
      setChats(prev => prev.map(chat => (chat.id === chatId ? { ...chat, title } : chat)))
    } catch (error) {
      console.error('Failed to rename chat', error)
      throw error
    }
  }, [])

  const value = useMemo(
    () => ({
      chats,
      setChats,
      selectedChat,
      chatId,
      selectChat,
      deselectChat,
      createAndSelectNewChat,
      pinChat,
      deleteChat,
      renameChat,
      isChatSelected: Boolean(selectedChat),
    }),
    [
      chats,
      selectedChat,
      chatId,
      selectChat,
      deselectChat,
      createAndSelectNewChat,
      pinChat,
      deleteChat,
      renameChat,
    ]
  )

  return <ChatListContext.Provider value={value}>{children}</ChatListContext.Provider>
}

export const useChatList = (): ChatListContextProps => {
  const ctx = useContext(ChatListContext)
  if (!ctx) throw new Error('useChatList must be used within ChatListProvider')
  return ctx
}

// Export the context for useOptionalChat to use directly
export { ChatListContext }
