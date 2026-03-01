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
  loadingChats: boolean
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
  const [loadingChats, setLoadingChats] = useState(true)
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const userId = user?.id
  const chatById = useMemo(() => new Map(chats.map(chat => [chat.id, chat])), [chats])

  // Derive selectedChat from chatId and chats - URL is the single source of truth
  const selectedChat = useMemo(() => {
    if (!chatId) return undefined

    const chat = chatById.get(chatId)

    // Keep URL as source of truth even if chats list hasn't hydrated yet.
    if (!chat) {
      return {
        id: chatId,
        title: '',
        createdAt: new Date().toISOString(),
        finishedAt: null,
        lastActivityAt: null,
        isResumable: false,
        hasIncompleteMessage: false,
        isPinned: false,
      }
    }

    return chat
  }, [chatById, chatId])

  const selectChat = useCallback(
    (chat: Chat) => {
      router.push(`/chats/${chat.id}`, { scroll: false })
    },
    [router]
  )

  const createAndSelectNewChat = useCallback(async (): Promise<string> => {
    const newChat = await chatApi.createChat()
    setChats(prev => [...prev, newChat])
    router.push(`/chats/${newChat.id}`, { scroll: false })
    return newChat.id
  }, [router])

  // Load chats when user logs in.
  useEffect(() => {
    let cancelled = false

    if (authLoading) {
      setLoadingChats(true)
      return () => {
        cancelled = true
      }
    }

    if (!userId) {
      setChats([])
      setLoadingChats(false)
      return () => {
        cancelled = true
      }
    }

    // Keep skeleton visible while deferred fetch is pending.
    setLoadingChats(true)

    const loadChats = async () => {
      try {
        const userChats = await chatApi.listUserChats()
        if (!cancelled) {
          setChats(userChats)
        }
      } catch (err) {
        console.error('Failed to load chats', err)
      } finally {
        if (!cancelled) {
          setLoadingChats(false)
        }
      }
    }
    if (!defer) {
      loadChats()
      return () => {
        cancelled = true
      }
    }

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

    const timeout = setTimeout(run, 0)
    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [authLoading, defer, userId])

  const deselectChat = useCallback(() => {
    router.push('/', { scroll: false })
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
      loadingChats,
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
      loadingChats,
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
