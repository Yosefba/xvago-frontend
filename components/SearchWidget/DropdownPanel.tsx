'use client'

import { useState, useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { TabId } from './types'
import { DROPDOWN_WIDTHS } from './constants'
import { SEARCH_WIDGET_CONFIG } from '@/lib/animations/searchWidget'

export interface DropdownPosition {
  top: number
  left: number
}

interface DropdownPanelProps {
  activeTab: TabId | null
  position: DropdownPosition
  dropdownOffset: number
  anchorWidth: number
  isRTL?: boolean
  children: ReactNode
}

export function DropdownPanel({
  activeTab,
  position,
  dropdownOffset,
  anchorWidth,
  // isRTL is available for future RTL-specific adjustments if needed
  // Currently, getBoundingClientRect() handles RTL positioning correctly
  children,
}: DropdownPanelProps) {
  const [mounted, setMounted] = useState(false)

  // Portal safety pattern - ensure we're in browser and DOM is ready
  useEffect(() => {
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        setMounted(true)
      })
    }
  }, [])

  if (!mounted || activeTab === null) {
    return null
  }

  const widths = DROPDOWN_WIDTHS[activeTab]

  return createPortal(
    <div
      data-portal-dropdown
      className="fixed z-2400 max-w-[calc(100vw-24px)]"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        transform: `translateX(calc(-50% + ${dropdownOffset}px - ${anchorWidth ? anchorWidth / 2 : 0}px))`,
        width: widths.max,
        minWidth: widths.min,
        transitionProperty: 'transform, width',
        transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION,
        transitionTimingFunction: SEARCH_WIDGET_CONFIG.CSS_EASING,
      }}
    >
      <div className="bg-card border-border rounded-3xl border p-4 shadow-2xl shadow-black/10">
        {children}
      </div>
    </div>,
    document.body
  )
}
