'use client'

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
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
  setMessagesForChat: (chatId: string, messages: Message[]) => void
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
const EMPTY_MESSAGES: Message[] = []

export const ChatThreadProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const params = useParams()
  const chatId = params?.chatId as string | undefined

  const [messagesByChat, setMessagesByChat] = useState<Record<string, Message[]>>({})
  const [loadingHistoryByChat, setLoadingHistoryByChat] = useState<Record<string, boolean>>({})
  const [historyErrorByChat, setHistoryErrorByChat] = useState<Record<string, string | null>>({})
  const [isFresh, setIsFresh] = useState<Set<string>>(new Set())
  const isFreshRef = useRef<Set<string>>(new Set())
  const messages = useMemo(
    () => (chatId ? (messagesByChat[chatId] ?? EMPTY_MESSAGES) : EMPTY_MESSAGES),
    [chatId, messagesByChat]
  )
  const loadingHistory = useMemo(
    () => (chatId ? loadingHistoryByChat[chatId] ?? false : false),
    [chatId, loadingHistoryByChat]
  )
  const historyError = useMemo(
    () => (chatId ? historyErrorByChat[chatId] ?? null : null),
    [chatId, historyErrorByChat]
  )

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
    if (msgs.length === 0) return

    setMessagesByChat(prev => {
      const next = { ...prev }
      const grouped = new Map<string, Message[]>()

      for (const msg of msgs) {
        const targetChatId = msg.chatId || chatId
        if (!targetChatId) continue
        const normalizedMessage = msg.chatId ? msg : { ...msg, chatId: targetChatId }

        const existing = grouped.get(targetChatId)
        if (existing) {
          existing.push(normalizedMessage)
        } else {
          grouped.set(targetChatId, [normalizedMessage])
        }
      }

      for (const [targetChatId, chatMessages] of grouped.entries()) {
        next[targetChatId] = [...(next[targetChatId] ?? []), ...chatMessages]
      }

      return next
    })
  }, [chatId])

  const setMessagesForChat = useCallback((targetChatId: string, chatMessages: Message[]) => {
    if (!targetChatId) return
    setMessagesByChat(prev => ({
      ...prev,
      [targetChatId]: chatMessages.map(msg =>
        msg.chatId === targetChatId ? msg : { ...msg, chatId: targetChatId }
      ),
    }))
  }, [])

  const resetMessages = useCallback(() => {
    if (!chatId) return
    setMessagesByChat(prev => ({
      ...prev,
      [chatId]: [],
    }))
  }, [chatId])

  const patchMessage = useCallback((id: string, patch: Partial<Message>) => {
    setMessagesByChat(prev => {
      let changed = false
      const next: Record<string, Message[]> = {}

      for (const [targetChatId, chatMessages] of Object.entries(prev)) {
        let chatChanged = false
        const updatedMessages = chatMessages.map(msg => {
          if (msg.id !== id) return msg
          chatChanged = true
          return { ...msg, ...patch }
        })

        next[targetChatId] = chatChanged ? updatedMessages : chatMessages
        changed = changed || chatChanged
      }

      return changed ? next : prev
    })
  }, [])

  const setLoadingHistory = useCallback<Dispatch<SetStateAction<boolean>>>(
    value => {
      if (!chatId) return
      setLoadingHistoryByChat(prev => {
        const current = prev[chatId] ?? false
        const nextValue = typeof value === 'function' ? value(current) : value
        return { ...prev, [chatId]: nextValue }
      })
    },
    [chatId]
  )

  const setHistoryError = useCallback<Dispatch<SetStateAction<string | null>>>(
    value => {
      if (!chatId) return
      setHistoryErrorByChat(prev => {
        const current = prev[chatId] ?? null
        const nextValue = typeof value === 'function' ? value(current) : value
        return { ...prev, [chatId]: nextValue }
      })
    },
    [chatId]
  )

  const value = useMemo(
    () => ({
      messages,
      appendMessages,
      setMessagesForChat,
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
      setMessagesForChat,
      patchMessage,
      resetMessages,
      loadingHistory,
      setLoadingHistory,
      historyError,
      setHistoryError,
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
