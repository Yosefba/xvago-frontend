'use client'

import React, { useRef, useState, useEffect, type ReactNode } from 'react'
import { MapPin, Calendar, Users, X } from 'lucide-react'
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
  onDestinationClear: () => void
  dateRangeText: string
  occupancyText: string
  searchButton: ReactNode
  // Translations
  tabCaptions: [string, string, string]
  ariaLabel: string
}

const TAB_ICONS = [MapPin, Calendar, Users] as const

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
  onDestinationClear,
  dateRangeText,
  occupancyText,
  searchButton,
  tabCaptions,
  ariaLabel,
}: TabBarProps) {
  const tabElementRefs = useRef<(HTMLElement | null)[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const [pillStyle, setPillStyle] = useState<React.CSSProperties>({ opacity: 0 })

  // Calculate pill position and dropdown position when active tab changes
  useEffect(() => {
    if (activeTab !== null && tabElementRefs.current[activeTab]) {
      const tab = tabElementRefs.current[activeTab]
      const container = containerRef.current
      if (tab && container) {
        // Update pill style - offsetLeft works correctly for both LTR and RTL
        setPillStyle({
          width: tab.offsetWidth,
          transform: `translateX(${tab.offsetLeft}px)`,
          opacity: 1,
        })

        // Calculate and report dropdown position
        if (onPositionChange) {
          const tabRect = tab.getBoundingClientRect()
          const containerRect = container.getBoundingClientRect()
          // Use getBoundingClientRect which respects RTL automatically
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
    } else {
      setPillStyle(prev => ({ ...prev, opacity: 0 }))
      onPositionChange?.(null)
    }
  }, [activeTab, onPositionChange, isRTL])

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
        'overflow-hidden rounded-full border p-0 transition-all',
        activeTab !== null
          ? 'bg-sidebar shadow-none'
          : 'bg-card shadow-[0_0px_15px_rgba(0,0,0,0.1)]'
      )}
      style={{ transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION }}
    >
      <div className="relative flex gap-0">
        {/* Animated Pill Background */}
        <div
          className="bg-card/90 dark:bg-card/90 absolute start-0 shadow-[0_4px_12px_rgba(0,0,0,0.1),0_2px_4px_rgba(0,0,0,0.08)]"
          style={{
            height: `${config.height}px`,
            borderRadius: `${config.borderRadius * 4}px`,
            transitionProperty: 'transform, width, opacity',
            transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION,
            transitionTimingFunction: SEARCH_WIDGET_CONFIG.CSS_EASING,
            ...pillStyle,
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
            transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION_FAST,
          }}
        >
          {config.showCaptions && (
            <div className="font-semibold" style={{ fontSize: config.captionFontSize }}>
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
            aria-label="Clear destination"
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
              opacity: isDestinationFocused && destinationValue.length > 0 ? 1 : 0,
              transform: `translateY(-50%) scale(${
                isDestinationFocused && destinationValue.length > 0 ? 1 : 0.85
              })`,
              pointerEvents: isDestinationFocused && destinationValue.length > 0 ? 'auto' : 'none',
            }}
          >
            <X className="size-3.5" />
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
                'text-foreground relative z-10 flex cursor-pointer flex-row items-center justify-between gap-4 px-4 font-semibold transition-colors',
                !isActive && 'hover:bg-accent'
              )}
              style={{
                flex: flexRatio,
                height: `${config.height}px`,
                borderRadius: `${(config.borderRadius - 1) * 4}px`,
                fontSize: config.fontSize,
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
                  <div className="font-semibold" style={{ fontSize: config.captionFontSize }}>
                    {tabCaptions[index]}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  {config.showIcons && <Icon size={config.iconSize} aria-hidden="true" />}
                  <span>{displayTexts[index]}</span>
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
