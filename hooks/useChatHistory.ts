'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useChatList } from '../contexts/ChatListContext'
import { useChatThread } from '../contexts/ChatThreadContext'
import { chatApi } from '../lib/api/chat'

const PAGE_LIMIT = 30

export const useChatHistory = () => {
  const { selectedChat } = useChatList()
  const {
    setMessagesForChat,
    setLoadingHistory,
    loadingHistory,
    isFreshRef,
    setHistoryError,
    historyError,
  } = useChatThread()

  const requestVersionRef = useRef(0)
  const [reloadVersion, setReloadVersion] = useState(0)

  const retry = useCallback(() => {
    setReloadVersion(prev => prev + 1)
  }, [])

  useEffect(() => {
    const activeChatId = selectedChat?.id
    if (!activeChatId) return

    if (isFreshRef.current.has(activeChatId)) {
      return
    }

    const requestVersion = requestVersionRef.current + 1
    requestVersionRef.current = requestVersion
    let cancelled = false

    setLoadingHistory(true)
    setHistoryError(null)

    chatApi
      .getHistory(activeChatId)
      .then(fullHistory => {
        if (cancelled || requestVersion !== requestVersionRef.current) return

        const sorted = [...fullHistory].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
        setMessagesForChat(activeChatId, sorted.slice(-PAGE_LIMIT))
      })
      .catch(error => {
        if (cancelled || requestVersion !== requestVersionRef.current) return
        console.error('Failed to load chat history', error)
        setHistoryError('Failed to load chat history')
      })
      .finally(() => {
        if (cancelled || requestVersion !== requestVersionRef.current) return
        setLoadingHistory(false)
      })

    return () => {
      cancelled = true
    }
  }, [isFreshRef, reloadVersion, selectedChat?.id, setHistoryError, setLoadingHistory, setMessagesForChat])

  return { loadingHistory, historyError, retry }
}
