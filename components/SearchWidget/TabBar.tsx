'use client'

import React, { useRef, useState, useLayoutEffect, type ReactNode } from 'react'
import { MapPin, Calendar, Users, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { TabId, SizeConfig } from './types'
import { TAB_CONFIGS } from './types'
import { SEARCH_WIDGET_CONFIG } from '@/lib/animations/searchWidget'

interface TabA11yProps {
  role: 'tab'
  'aria-selected': boolean
  'aria-controls': string
  id: string
  tabIndex: number
}

export interface DropdownPositionInfo {
  top: number
  left: number
  dropdownOffset: number
  anchorWidth: number
  isRTL: boolean
}

interface TabBarProps {
  activeTab: TabId | null
  config: SizeConfig
  onTabClick: (index: TabId) => void
  onPositionChange?: (position: DropdownPositionInfo | null) => void
  getTabProps: (index: TabId) => TabA11yProps
  setTabRef: (index: number) => (el: HTMLElement | null) => void
  handleKeyDown: (e: React.KeyboardEvent) => void
  isRTL: boolean
  // Tab content slots
  destinationInput: ReactNode
  destinationValue: string
  isDestinationFocused: boolean
  isDestinationLoading?: boolean
  onDestinationClear: () => void
  dateRangeText: string
  occupancyText: string
  searchButton: ReactNode
  // Translations
  tabCaptions: [string, string, string]
  ariaLabel: string
}

const TAB_ICONS = [MapPin, Calendar, Users] as const
interface PillGeometry {
  width: number
  offsetX: number
  opacity: number
}

export function TabBar({
  activeTab,
  config,
  onTabClick,
  onPositionChange,
  getTabProps,
  setTabRef,
  handleKeyDown,
  isRTL,
  destinationInput,
  destinationValue,
  isDestinationFocused,
  isDestinationLoading = false,
  onDestinationClear,
  dateRangeText,
  occupancyText,
  searchButton,
  tabCaptions,
  ariaLabel,
}: TabBarProps) {
  const tabElementRefs = useRef<(HTMLElement | null)[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const valueFontSize = `calc(${config.fontSize} + 0.02rem)`
  const [pillGeometry, setPillGeometry] = useState<PillGeometry>({
    width: 0,
    offsetX: 0,
    opacity: 0,
  })

  // Calculate pill position and dropdown position when active tab changes
  useLayoutEffect(() => {
    const updateGeometry = () => {
      const container = containerRef.current
      const tab = activeTab !== null ? tabElementRefs.current[activeTab] : null

      if (!container || !tab) {
        setPillGeometry(prev =>
          prev.opacity === 0 ? prev : { width: prev.width, offsetX: prev.offsetX, opacity: 0 }
        )
        onPositionChange?.(null)
        return
      }

      const nextGeometry: PillGeometry = {
        width: tab.offsetWidth,
        offsetX: tab.offsetLeft,
        opacity: 1,
      }

      setPillGeometry(prev =>
        prev.width === nextGeometry.width &&
        prev.offsetX === nextGeometry.offsetX &&
        prev.opacity === nextGeometry.opacity
          ? prev
          : nextGeometry
      )

      if (onPositionChange) {
        const tabRect = tab.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()
        const dropdownOffset = tabRect.left - containerRect.left + tabRect.width / 2

        onPositionChange({
          top: containerRect.bottom + 8,
          left: containerRect.left + containerRect.width / 2,
          dropdownOffset,
          anchorWidth: container.offsetWidth,
          isRTL,
        })
      }
    }

    updateGeometry()

    if (typeof window === 'undefined') {
      return
    }

    window.addEventListener('resize', updateGeometry)

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            updateGeometry()
          })
        : null

    if (resizeObserver) {
      if (containerRef.current) {
        resizeObserver.observe(containerRef.current)
      }
      for (const tabRef of tabElementRefs.current) {
        if (tabRef) {
          resizeObserver.observe(tabRef)
        }
      }
    }

    return () => {
      window.removeEventListener('resize', updateGeometry)
      resizeObserver?.disconnect()
    }
  }, [activeTab, onPositionChange, isRTL, config.height])

  // Combined ref setter for both internal tracking and external a11y refs
  const createRefSetter = (index: number) => (el: HTMLElement | null) => {
    tabElementRefs.current[index] = el
    setTabRef(index)(el)
  }

  const displayTexts = ['', dateRangeText, occupancyText]

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        'overflow-visible rounded-full border p-0 transition-all',
        activeTab !== null
          ? 'bg-secondary shadow-none'
          : 'bg-card shadow-[0_0px_15px_rgba(0,0,0,0.1)]'
      )}
      style={{
        transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION_PILL,
        transitionTimingFunction: SEARCH_WIDGET_CONFIG.CSS_EASING_PILL,
      }}
    >
      <div className="relative flex gap-0">
        {/* Animated Pill Background */}
        <div
          className="bg-card border-border/60 absolute left-0 border shadow-[0_5px_14px_-12px_rgba(15,23,42,0.24),0_1px_4px_-2px_rgba(15,23,42,0.12)] dark:shadow-[0_10px_24px_-16px_rgba(0,0,0,0.58),0_2px_8px_-4px_rgba(0,0,0,0.34)]"
          style={{
            borderRadius: '9999px',
            transitionProperty: 'transform, width, opacity',
            transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION_PILL,
            transitionTimingFunction: SEARCH_WIDGET_CONFIG.CSS_EASING_PILL,
            width: pillGeometry.width + 2,
            opacity: pillGeometry.opacity,
            transform: `translate3d(${pillGeometry.offsetX - 1}px, 0, 0)`,
            top: '-1px',
            bottom: '-1px',
            willChange: 'transform, width',
          }}
        />

        {/* Destination Tab (index 0) */}
        <div
          {...getTabProps(0)}
          ref={createRefSetter(0)}
          onClick={() => onTabClick(0)}
          className={cn(
            'text-foreground relative z-10 flex cursor-pointer transition-colors',
            config.showCaptions
              ? 'flex-col items-start justify-center'
              : 'flex-row items-center justify-center',
            activeTab !== 0 && 'hover:bg-accent'
          )}
          style={{
            flex: config.tabFlexRatios.destination,
            height: `${config.height}px`,
            borderRadius: `${(config.borderRadius - 1) * 4}px`,
            paddingInlineStart: `${config.padding * 8}px`,
            paddingInlineEnd: `${config.padding * 8}px`,
            fontSize: valueFontSize,
            transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION_FAST,
          }}
        >
          {config.showCaptions && (
            <div className="font-medium" style={{ fontSize: config.captionFontSize }}>
              {tabCaptions[0]}
            </div>
          )}
          <div className="flex w-full items-center gap-3 pe-10">
            {config.showIcons && <MapPin size={config.iconSize} aria-hidden="true" />}
            {destinationInput}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isDestinationLoading ? 'Loading destination suggestions' : 'Clear destination'}
            disabled={isDestinationLoading}
            onMouseDown={e => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onClick={e => {
              e.stopPropagation()
              onDestinationClear()
            }}
            className="hover:bg-muted/50 absolute end-3 top-1/2 z-20 h-8 w-8 shrink-0 rounded-full transition-all duration-200 ease-out"
            style={{
              opacity: (isDestinationFocused || isDestinationLoading) && destinationValue.length > 0 ? 1 : 0,
              transform: `translateY(-50%) scale(${
                (isDestinationFocused || isDestinationLoading) && destinationValue.length > 0 ? 1 : 0.85
              })`,
              pointerEvents:
                isDestinationFocused && destinationValue.length > 0 && !isDestinationLoading
                  ? 'auto'
                  : 'none',
            }}
          >
            {isDestinationLoading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <X className="size-3.5" />
            )}
          </Button>
        </div>

        {/* Dates and Guests Tabs (index 1, 2) */}
        {[1, 2].map(index => {
          const Icon = TAB_ICONS[index]
          const isActive = activeTab === index
          const tabConfig = TAB_CONFIGS[index]
          const flexRatio = index === 1 ? config.tabFlexRatios.dates : config.tabFlexRatios.guests

          return (
            <div
              key={tabConfig.id}
              {...getTabProps(index as TabId)}
              ref={createRefSetter(index)}
              onClick={() => onTabClick(index as TabId)}
              className={cn(
                'text-foreground relative z-10 flex cursor-pointer flex-row items-center justify-between gap-4 px-4 transition-colors',
                !isActive && 'hover:bg-accent'
              )}
              style={{
                flex: flexRatio,
                height: `${config.height}px`,
                borderRadius: `${(config.borderRadius - 1) * 4}px`,
                fontSize: valueFontSize,
                transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION_FAST,
              }}
            >
              <div
                className={cn(
                  'flex flex-1',
                  config.showCaptions
                    ? 'flex-col items-start justify-center'
                    : 'flex-row items-center justify-center'
                )}
                style={{ gap: config.showCaptions ? 0 : '0.75rem' }}
              >
                {config.showCaptions && (
                  <div className="font-medium" style={{ fontSize: config.captionFontSize }}>
                    {tabCaptions[index]}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  {config.showIcons && <Icon size={config.iconSize} aria-hidden="true" />}
                  <span className="font-medium">{displayTexts[index]}</span>
                </div>
              </div>

              {/* Search Button inside last tab */}
              {index === 2 && searchButton}
            </div>
          )
        })}
      </div>
    </div>
  )
}
