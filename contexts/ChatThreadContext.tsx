'use client'

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useEffect,
  useRef,
  useMemo,
  Dispatch,
  SetStateAction,
} from 'react'
import { Message } from '../types/chat'
import { useParams } from 'next/navigation'

interface ChatThreadContextProps {
  messages: Message[]
  appendMessages: (msgs: Message[]) => void
  prependMessages: (msgs: Message[]) => void
  patchMessage: (id: string, patch: Partial<Message>) => void
  resetMessages: () => void
  loadingHistory: boolean
  setLoadingHistory: Dispatch<SetStateAction<boolean>>
  historyError: string | null
  setHistoryError: Dispatch<SetStateAction<string | null>>
  isFresh: Set<string>
  isFreshRef: React.MutableRefObject<Set<string>>
  markChatAsFresh: (chatId: string) => void
  markChatAsNotFresh: (chatId: string) => void
}

const ChatThreadContext = createContext<ChatThreadContextProps | undefined>(undefined)

export const ChatThreadProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const params = useParams()
  const chatId = params?.chatId as string | undefined

  const [messages, setMessages] = useState<Message[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [isFresh, setIsFresh] = useState<Set<string>>(new Set())
  const isFreshRef = useRef<Set<string>>(new Set())
  const previousChatIdRef = useRef<string | undefined>(undefined)

  // Clear messages when switching to a different chat
  useEffect(() => {
    // Don't clear if it's the same chat
    if (previousChatIdRef.current === chatId) {
      return
    }

    // Don't clear messages if this is a fresh chat (actively being created)
    // Use ref for synchronous check since state updates are async
    if (chatId && isFreshRef.current.has(chatId)) {
      previousChatIdRef.current = chatId
      return
    }

    // Clear messages and error when switching chats or going to home
    setMessages([])
    setHistoryError(null)
    previousChatIdRef.current = chatId
  }, [chatId])

  const markChatAsFresh = useCallback((chatId: string) => {
    isFreshRef.current = new Set(isFreshRef.current).add(chatId)
    setIsFresh(prev => new Set(prev).add(chatId))
  }, [])

  const markChatAsNotFresh = useCallback((chatId: string) => {
    isFreshRef.current.delete(chatId)
    setIsFresh(prev => {
      const next = new Set(prev)
      next.delete(chatId)
      return next
    })
  }, [])

  const appendMessages = useCallback((msgs: Message[]) => {
    setMessages(prev => [...prev, ...msgs])
  }, [])

  const prependMessages = useCallback((msgs: Message[]) => {
    setMessages(prev => [...msgs, ...prev])
  }, [])

  const resetMessages = useCallback(() => setMessages([]), [])

  const patchMessage = useCallback((id: string, patch: Partial<Message>) => {
    setMessages(prev => prev.map(msg => (msg.id === id ? { ...msg, ...patch } : msg)))
  }, [])

  const value = useMemo(
    () => ({
      messages,
      appendMessages,
      prependMessages,
      patchMessage,
      resetMessages,
      loadingHistory,
      setLoadingHistory,
      historyError,
      setHistoryError,
      isFresh,
      isFreshRef,
      markChatAsFresh,
      markChatAsNotFresh,
    }),
    [
      messages,
      appendMessages,
      prependMessages,
      patchMessage,
      resetMessages,
      loadingHistory,
      historyError,
      isFresh,
      markChatAsFresh,
      markChatAsNotFresh,
    ]
  )

  return <ChatThreadContext.Provider value={value}>{children}</ChatThreadContext.Provider>
}

export const useChatThread = (): ChatThreadContextProps => {
  const ctx = useContext(ChatThreadContext)
  if (!ctx) throw new Error('useChatThread must be used within ChatThreadProvider')
  return ctx
}
