'use client'

import { useCallback, useLayoutEffect, useRef } from 'react'
import { useIsMobile } from './use-mobile'

/**
 * Thread scroll root information for chat auto-scroll behavior.
 */
export interface ThreadScrollRoot {
  element: HTMLElement
  type: 'document' | 'element'
}

function getDocumentScrollRoot(doc: Document): HTMLElement {
  return (doc.scrollingElement as HTMLElement | null) ?? doc.documentElement
}

function resolveThreadScrollRoot(isMobile: boolean): ThreadScrollRoot | null {
  if (typeof document === 'undefined') return null

  const documentRoot = getDocumentScrollRoot(document)

  // Mobile must always use document scrolling.
  if (isMobile) {
    return { element: documentRoot, type: 'document' }
  }

  const explicitRoot = document.querySelector<HTMLElement>('[data-chat-thread-scroll-root]')
  if (explicitRoot) {
    return { element: explicitRoot, type: 'element' }
  }

  const desktopRoot = document.querySelector<HTMLElement>('[data-scroll-container]')
  if (desktopRoot) {
    return { element: desktopRoot, type: 'element' }
  }

  return { element: documentRoot, type: 'document' }
}

export function useThreadScrollRootResolver() {
  const isMobile = useIsMobile()
  const rootRef = useRef<ThreadScrollRoot | null>(null)

  useLayoutEffect(() => {
    rootRef.current = resolveThreadScrollRoot(isMobile)
  }, [isMobile])

  return useCallback((): ThreadScrollRoot | null => {
    if (rootRef.current) return rootRef.current

    const resolved = resolveThreadScrollRoot(isMobile)
    rootRef.current = resolved
    return resolved
  }, [isMobile])
}

export function getThreadScrollEventTarget(root: ThreadScrollRoot): Window | HTMLElement {
  return root.type === 'document' ? window : root.element
}

function getMetricContainer(root: ThreadScrollRoot): HTMLElement {
  return root.type === 'document' ? getDocumentScrollRoot(root.element.ownerDocument) : root.element
}

export function isThreadNearBottom(root: ThreadScrollRoot, threshold = 120): boolean {
  const container = getMetricContainer(root)
  const distanceToBottom = container.scrollHeight - container.scrollTop - container.clientHeight
  return distanceToBottom <= threshold
}

export function scrollThreadToBottom(root: ThreadScrollRoot) {
  if (root.type === 'document') {
    const doc = root.element.ownerDocument
    const metricsRoot = getDocumentScrollRoot(doc)
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight
    const maxTop = Math.max(0, metricsRoot.scrollHeight - viewportHeight)
    window.scrollTo({ top: maxTop, behavior: 'auto' })
    return
  }

  root.element.scrollTop = root.element.scrollHeight
}
