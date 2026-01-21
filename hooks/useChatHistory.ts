'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { useChatList } from '../contexts/ChatListContext'
import { useChatThread } from '../contexts/ChatThreadContext'
import { chatApi } from '../lib/api/chat'

/** How many messages we request per page */
const PAGE_LIMIT = 30

/**
 * Hook that
 *   – loads the first page whenever `chatId` changes,
 *   – provides `loadOlder` for infinite‑scroll,
 *   – keeps the scroll position stable when we prepend,
 *   – returns a stable sentinel ref for the IntersectionObserver.
 *   – uses document/window scroll instead of a scroll container.
 */
export const useChatHistory = () => {
  const { selectedChat } = useChatList()
  const {
    appendMessages,
    prependMessages,
    resetMessages,
    setLoadingHistory,
    loadingHistory,
    isFresh,
    setHistoryError,
    historyError,
  } = useChatThread()

  const pageRef = useRef(1) // 1‑based page counter
  const loadingOlderRef = useRef(false) // prevent parallel loads
  const [sentinelNode, setSentinelNode] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!selectedChat) {
      // Nothing to show – clear everything
      pageRef.current = 1
      return
    }

    ;(async () => {
      setLoadingHistory(true)
      setHistoryError(null)
      try {
        // Skip loading history if chat is fresh (actively streaming)
        if (isFresh.has(selectedChat.id)) {
          return
        }
        const fullHistory = await chatApi.getHistory(selectedChat.id)
        const sorted = fullHistory.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )

        // Reset pagination state
        pageRef.current = 1

        // Show the first chunk (newest) at the bottom
        const initialChunk = sorted.slice(-PAGE_LIMIT)
        resetMessages()
        appendMessages(initialChunk)
      } catch (e) {
        console.error('Failed to load chat history', e)
        setHistoryError('Failed to load chat history')
      } finally {
        setLoadingHistory(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChat?.id])

  //  Load the next older page – used by the IntersectionObserver
  const loadOlder = useCallback(async () => {
    if (!selectedChat || loadingOlderRef.current) return

    loadingOlderRef.current = true
    const nextPage = pageRef.current + 1 // page numbers start at 1
    try {
      const older = await chatApi.getMessagesPage(selectedChat.id, nextPage, PAGE_LIMIT)

      if (older.length) {
        const sorted = older.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )

        // Preserve visual scroll position while we prepend
        const prevHeight = document.documentElement.scrollHeight
        const prevTop = window.scrollY

        prependMessages(sorted)
        // after the render the DOM will contain the new items,
        // we adjust the scrollTop so the view stays exactly where it was.
        requestAnimationFrame(() => {
          const newHeight = document.documentElement.scrollHeight
          window.scrollTo(0, prevTop + (newHeight - prevHeight))
        })

        // bump the page counter
        pageRef.current = nextPage
      }
    } catch (e) {
      console.error('❌ loadOlder failed', e)
    } finally {
      loadingOlderRef.current = false
    }
  }, [selectedChat, prependMessages])

  /** -----------------------------------------------------------------
   *  IntersectionObserver – watches a sentinel element placed at the *top*
   *  Uses viewport as root (null) for document-level scrolling
   * ----------------------------------------------------------------- */
  useEffect(() => {
    if (!sentinelNode) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !loadingHistory) {
          void loadOlder()
        }
      },
      {
        root: null, // Use viewport for document scrolling
        rootMargin: '200px', // start loading a bit before we hit the top
        threshold: 0,
      }
    )

    observer.observe(sentinelNode)

    // Properly clean up the observer when dependencies change
    return () => observer.disconnect()
  }, [sentinelNode, loadOlder, loadingHistory])

  // Stable ref callback to capture the sentinel element
  const sentinelRef = useCallback((node: HTMLDivElement | null) => {
    setSentinelNode(node)
  }, [])

  return { sentinelRef, loadingHistory, historyError }
}
