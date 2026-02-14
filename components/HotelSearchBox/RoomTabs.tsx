'use client'

import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLocale, useTranslations } from 'next-intl'
import useEmblaCarousel from 'embla-carousel-react'
import { SEARCH_WIDGET_CONFIG } from '@/lib/animations/searchWidget'
import { getDirection } from '@/i18n/shared'

interface RoomTabsProps {
  roomCount: number
  activeRoom: number
  onRoomChange: (index: number) => void
  onAddRoom: () => void
  onRemoveRoom: (index: number) => void
  canAddRoom: boolean
  canRemoveRoom: boolean
  variant?: 'mobile' | 'desktop'
}

export function RoomTabs({
  roomCount,
  activeRoom,
  onRoomChange,
  onAddRoom,
  onRemoveRoom,
  canAddRoom,
  canRemoveRoom,
  variant = 'desktop',
}: RoomTabsProps) {
  const t = useTranslations('occupancyPicker')
  const locale = useLocale()
  const isRTL = getDirection(locale) === 'rtl'
  const isMobile = variant === 'mobile'

  if (isMobile) {
    return (
      <MobileRoomTabs
        roomCount={roomCount}
        activeRoom={activeRoom}
        onRoomChange={onRoomChange}
        onAddRoom={onAddRoom}
        onRemoveRoom={onRemoveRoom}
        canAddRoom={canAddRoom}
        canRemoveRoom={canRemoveRoom}
        isRTL={isRTL}
        t={t}
      />
    )
  }

  return (
    <DesktopRoomTabs
      roomCount={roomCount}
      activeRoom={activeRoom}
      onRoomChange={onRoomChange}
      onAddRoom={onAddRoom}
      onRemoveRoom={onRemoveRoom}
      canAddRoom={canAddRoom}
      canRemoveRoom={canRemoveRoom}
      isRTL={isRTL}
      t={t}
    />
  )
}

interface InternalTabsProps {
  roomCount: number
  activeRoom: number
  onRemoveRoom: (index: number) => void
  canRemoveRoom: boolean
  onRoomChange: (index: number) => void
  onAddRoom: () => void
  canAddRoom: boolean
  isRTL: boolean
  t: ReturnType<typeof useTranslations<'occupancyPicker'>>
}

function MobileRoomTabs({
  roomCount,
  activeRoom,
  onRoomChange,
  onAddRoom,
  onRemoveRoom,
  canAddRoom,
  canRemoveRoom,
  t,
}: InternalTabsProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  })

  // Scroll to active tab when it changes
  useEffect(() => {
    if (emblaApi) {
      emblaApi.scrollTo(activeRoom)
    }
  }, [emblaApi, activeRoom])

  const handleRemove = (e: React.MouseEvent, index: number) => {
    e.stopPropagation()
    onRemoveRoom(index)
  }

  return (
    <div className="bg-muted mb-3 rounded-full">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-1 p-1">
          {Array.from({ length: roomCount }).map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => onRoomChange(index)}
              className={cn(
                'border-border relative shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all',
                activeRoom === index
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t('roomLabel', { index: index + 1 })}
              {canRemoveRoom && activeRoom === index && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={e => handleRemove(e, index)}
                  onKeyDown={e =>
                    e.key === 'Enter' && handleRemove(e as unknown as React.MouseEvent, index)
                  }
                  className="bg-muted hover:bg-destructive/10 hover:text-destructive text-muted-foreground absolute -top-1 -end-1 flex h-5 w-5 items-center justify-center rounded-full transition-colors"
                >
                  <X className="h-3 w-3" />
                </span>
              )}
            </button>
          ))}
          {canAddRoom && (
            <button
              type="button"
              onClick={onAddRoom}
              className="text-primary hover:text-primary/80 flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function DesktopRoomTabs({
  roomCount,
  activeRoom,
  onRoomChange,
  onAddRoom,
  onRemoveRoom,
  canAddRoom,
  canRemoveRoom,
  isRTL,
  t,
}: InternalTabsProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [pillStyle, setPillStyle] = useState<React.CSSProperties>({ opacity: 0 })

  // Calculate pill position when active tab changes
  useEffect(() => {
    const tab = tabRefs.current[activeRoom]
    const container = containerRef.current
    if (tab && container) {
      setPillStyle({
        width: tab.offsetWidth,
        transform: `translateX(${tab.offsetLeft}px)`,
        opacity: 1,
      })
    }
  }, [activeRoom, roomCount])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        const nextIndex = isRTL ? Math.max(activeRoom - 1, 0) : Math.min(activeRoom + 1, roomCount - 1)
        onRoomChange(nextIndex)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        const prevIndex = isRTL ? Math.min(activeRoom + 1, roomCount - 1) : Math.max(activeRoom - 1, 0)
        onRoomChange(prevIndex)
      }
    },
    [activeRoom, roomCount, onRoomChange, isRTL]
  )

  const handleRemove = (e: React.MouseEvent, index: number) => {
    e.stopPropagation()
    onRemoveRoom(index)
  }

  return (
    <div
      ref={containerRef}
      role="tablist"
      onKeyDown={handleKeyDown}
      className="bg-muted relative mb-3 flex gap-2 rounded-full p-1"
    >
      {/* Animated Pill Background */}
      <div
        className="bg-card border-border absolute top-1 start-1 h-[calc(100%-8px)] rounded-full border shadow-sm"
        style={{
          transitionProperty: 'transform, width, opacity',
          transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION,
          transitionTimingFunction: SEARCH_WIDGET_CONFIG.CSS_EASING,
          ...pillStyle,
        }}
      />

      {Array.from({ length: roomCount }).map((_, index) => (
        <button
          key={index}
          ref={el => {
            tabRefs.current[index] = el
          }}
          type="button"
          role="tab"
          aria-selected={activeRoom === index}
          tabIndex={activeRoom === index ? 0 : -1}
          onClick={() => onRoomChange(index)}
          className={cn(
            'relative z-10 rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
            activeRoom === index
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground cursor-pointer',
            canRemoveRoom && activeRoom === index && 'pe-7'
          )}
        >
          {t('roomLabel', { index: index + 1 })}
          {canRemoveRoom && activeRoom === index && (
            <span
              role="button"
              tabIndex={0}
              onClick={e => handleRemove(e, index)}
              onKeyDown={e =>
                e.key === 'Enter' && handleRemove(e as unknown as React.MouseEvent, index)
              }
              className="hover:bg-destructive/10 hover:text-destructive text-muted-foreground absolute top-1/2 end-1 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full transition-colors"
            >
              <X className="h-4 w-4" />
            </span>
          )}
        </button>
      ))}

      {canAddRoom && (
        <button
          type="button"
          onClick={onAddRoom}
          className="text-primary hover:bg-primary/10 relative z-10 flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          {t('addRoom')}
        </button>
      )}
    </div>
  )
}
