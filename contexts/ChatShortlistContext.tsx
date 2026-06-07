'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useChatList } from '@/contexts/ChatListContext'
import {
  AddChatShortlistItemInput,
  ChatShortlistItem,
  ChatShortlistSnapshot,
  chatShortlistApi,
} from '@/lib/api/chat-shortlist'
import {
  addOptimisticShortlistItem,
  getShortlistHotelKey,
  removeShortlistItem,
  replaceOptimisticShortlistItem,
} from '@/lib/chat/shortlist'

export const CHAT_SHORTLIST_ENABLED =
  process.env.NEXT_PUBLIC_CHAT_SHORTLIST_ENABLED === 'true'

export interface ShortlistToggleInput extends AddChatShortlistItemInput {
  optimisticSnapshot: ChatShortlistSnapshot
}

interface ChatShortlistContextValue {
  enabled: boolean
  items: ChatShortlistItem[]
  loading: boolean
  open: boolean
  setOpen: (open: boolean) => void
  isPending: (supplierCode: string, supplierHotelId: string) => boolean
  findItem: (supplierCode: string, supplierHotelId: string) => ChatShortlistItem | undefined
  toggle: (input: ShortlistToggleInput) => Promise<void>
}

const ChatShortlistContext = createContext<ChatShortlistContextValue | null>(null)

export function ChatShortlistProvider({ children }: { children: React.ReactNode }) {
  const { chatId } = useChatList()
  const [items, setItems] = useState<ChatShortlistItem[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(() => new Set())
  const itemsRef = useRef(items)
  const pendingKeysRef = useRef(pendingKeys)

  useEffect(() => {
    itemsRef.current = items
  }, [items])

  useEffect(() => {
    pendingKeysRef.current = pendingKeys
  }, [pendingKeys])

  useEffect(() => {
    if (!CHAT_SHORTLIST_ENABLED || !chatId) {
      setItems([])
      setLoading(false)
      setOpen(false)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    void chatShortlistApi
      .list(chatId, controller.signal)
      .then(nextItems => {
        if (!controller.signal.aborted) setItems(nextItems)
      })
      .catch(() => {
        if (!controller.signal.aborted) setItems([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [chatId])

  const findItem = useCallback(
    (supplierCode: string, supplierHotelId: string) =>
      items.find(
        item =>
          item.supplierCode === supplierCode && item.supplierHotelId === supplierHotelId
      ),
    [items]
  )

  const isPending = useCallback(
    (supplierCode: string, supplierHotelId: string) =>
      pendingKeys.has(getShortlistHotelKey(supplierCode, supplierHotelId)),
    [pendingKeys]
  )

  const toggle = useCallback(
    async (input: ShortlistToggleInput) => {
      if (!CHAT_SHORTLIST_ENABLED || !chatId) return
      const key = getShortlistHotelKey(input.supplierCode, input.supplierHotelId)
      if (pendingKeysRef.current.has(key)) return

      const existing = itemsRef.current.find(
        item =>
          item.supplierCode === input.supplierCode &&
          item.supplierHotelId === input.supplierHotelId
      )
      const nextPending = new Set(pendingKeysRef.current).add(key)
      pendingKeysRef.current = nextPending
      setPendingKeys(nextPending)
      let optimisticId: string | null = null

      try {
        if (existing) {
          setItems(current => removeShortlistItem(current, existing.id))
          await chatShortlistApi.remove(chatId, existing.id)
          return
        }

        const optimisticItemId = `optimistic:${key}`
        optimisticId = optimisticItemId
        const optimisticItem: ChatShortlistItem = {
          id: optimisticItemId,
          chatId,
          sourceRunId: null,
          sourceArtifactId: input.artifactId,
          hotelId: input.hotelId,
          supplierCode: input.supplierCode,
          supplierHotelId: input.supplierHotelId,
          snapshot: input.optimisticSnapshot,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        setItems(current => addOptimisticShortlistItem(current, optimisticItem))
        const result = await chatShortlistApi.add(chatId, {
          artifactId: input.artifactId,
          searchId: input.searchId,
          hotelId: input.hotelId,
          supplierCode: input.supplierCode,
          supplierHotelId: input.supplierHotelId,
        })
        setItems(current =>
          replaceOptimisticShortlistItem(current, optimisticItemId, result.item)
        )
      } catch (error) {
        if (existing) {
          setItems(current =>
            current.some(item => item.id === existing.id) ? current : [...current, existing]
          )
        } else if (optimisticId) {
          setItems(current => removeShortlistItem(current, optimisticId!))
        }
        throw error
      } finally {
        const next = new Set(pendingKeysRef.current)
        next.delete(key)
        pendingKeysRef.current = next
        setPendingKeys(next)
      }
    },
    [chatId]
  )

  const value = useMemo<ChatShortlistContextValue>(
    () => ({
      enabled: CHAT_SHORTLIST_ENABLED,
      items,
      loading,
      open,
      setOpen,
      findItem,
      isPending,
      toggle,
    }),
    [findItem, isPending, items, loading, open, toggle]
  )

  return <ChatShortlistContext.Provider value={value}>{children}</ChatShortlistContext.Provider>
}

export function useChatShortlist(): ChatShortlistContextValue {
  const context = useContext(ChatShortlistContext)
  if (!context) {
    throw new Error('useChatShortlist must be used within ChatShortlistProvider')
  }
  return context
}
