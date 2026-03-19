'use client'

import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Plus, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useLocale, useTranslations } from 'next-intl'
import useEmblaCarousel from 'embla-carousel-react'
import { SEARCH_WIDGET_CONFIG } from '@/lib/animations/searchWidget'
import { getDirection } from '@/i18n/shared'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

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
  const prefersReducedMotion = useReducedMotion()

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
        prefersReducedMotion={prefersReducedMotion}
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
      prefersReducedMotion={prefersReducedMotion}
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
  prefersReducedMotion: boolean
}

interface RoomRemoveActionProps {
  isVisible: boolean
  ariaLabel: string
  onRemove: () => void
  prefersReducedMotion: boolean
  expandedWidth: number
  className: string
  iconClassName: string
}

function RoomRemoveAction({
  isVisible,
  ariaLabel,
  onRemove,
  prefersReducedMotion,
  expandedWidth,
  className,
  iconClassName,
}: RoomRemoveActionProps) {
  const transition = prefersReducedMotion
    ? SEARCH_WIDGET_CONFIG.REDUCED_MOTION
    : SEARCH_WIDGET_CONFIG.PILL

  return (
    <motion.div
      layout
      initial={false}
      animate={{
        width: isVisible ? expandedWidth : 0,
        opacity: isVisible ? 1 : 0,
        scale: isVisible || prefersReducedMotion ? 1 : 0.9,
      }}
      transition={transition}
      className="flex shrink-0 items-center justify-end overflow-hidden"
      aria-hidden={!isVisible}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        tabIndex={isVisible ? 0 : -1}
        onClick={e => {
          e.stopPropagation()
          onRemove()
        }}
        className={cn(className, !isVisible && 'pointer-events-none')}
      >
        <X className={iconClassName} />
      </button>
    </motion.div>
  )
}

function MobileRoomTabs({
  roomCount,
  activeRoom,
  onRoomChange,
  onAddRoom,
  onRemoveRoom,
  canAddRoom,
  canRemoveRoom,
  isRTL,
  t,
  prefersReducedMotion,
}: InternalTabsProps) {
  const layoutTransition = prefersReducedMotion
    ? SEARCH_WIDGET_CONFIG.REDUCED_MOTION
    : SEARCH_WIDGET_CONFIG.PILL

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
    direction: isRTL ? 'rtl' : 'ltr',
  })

  // Scroll to active tab when it changes
  useEffect(() => {
    if (emblaApi) {
      emblaApi.scrollTo(activeRoom)
    }
  }, [emblaApi, activeRoom, roomCount])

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
    [activeRoom, isRTL, onRoomChange, roomCount]
  )

  return (
    <div className="bg-secondary/75 dark:bg-secondary/55 mb-3 rounded-[1.35rem] border border-border/50 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-sm dark:border-border/85 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div
        ref={emblaRef}
        role="tablist"
        aria-orientation="horizontal"
        onKeyDown={handleKeyDown}
        className="overflow-hidden"
      >
        <div className="flex items-stretch gap-2 pe-1 [touch-action:pan-x]">
          {Array.from({ length: roomCount }).map((_, index) => {
            const isActive = activeRoom === index
            const roomLabel = t('roomLabel', { index: index + 1 })
            const showRemove = canRemoveRoom && isActive

            return (
              <motion.div
                key={index}
                layout
                transition={layoutTransition}
                className="flex shrink-0 items-center py-0.5"
              >
                <div
                  className={cn(
                    'border-border relative flex min-h-11 shrink-0 select-none items-center rounded-full border text-sm font-semibold whitespace-nowrap transition-[transform,color,background-color,border-color,box-shadow] [-webkit-tap-highlight-color:transparent]',
                    isActive
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground active:bg-card/80'
                  )}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={roomLabel}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => onRoomChange(index)}
                    className={cn(
                      'flex min-h-11 min-w-[5.5rem] items-center justify-center rounded-full ps-4 py-2 transition-transform active:scale-[0.98]',
                      showRemove ? 'pe-2' : 'pe-4'
                    )}
                  >
                    <span className="truncate">{roomLabel}</span>
                  </button>

                  <RoomRemoveAction
                    isVisible={showRemove}
                    ariaLabel={`${t('removeRoom')} ${roomLabel}`}
                    onRemove={() => onRemoveRoom(index)}
                    prefersReducedMotion={prefersReducedMotion}
                    expandedWidth={38}
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive active:bg-destructive/10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors active:scale-[0.98]"
                    iconClassName="h-4 w-4"
                  />
                </div>
              </motion.div>
            )
          })}

          {canAddRoom && (
            <motion.button
              layout
              type="button"
              onClick={onAddRoom}
              aria-label={t('addRoom')}
              transition={layoutTransition}
              className="border-primary/20 bg-primary/10 text-primary hover:bg-primary/15 active:bg-primary/20 flex h-11 w-11 shrink-0 self-center select-none items-center justify-center rounded-full border transition-[transform,color,background-color,border-color] [-webkit-tap-highlight-color:transparent] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
            </motion.button>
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
  prefersReducedMotion,
}: InternalTabsProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLDivElement | null)[]>([])
  const [pillStyle, setPillStyle] = useState<React.CSSProperties>({ opacity: 0 })
  const layoutTransition = prefersReducedMotion
    ? SEARCH_WIDGET_CONFIG.REDUCED_MOTION
    : SEARCH_WIDGET_CONFIG.PILL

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
  }, [activeRoom, roomCount, canRemoveRoom])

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

  return (
    <div
      ref={containerRef}
      role="tablist"
      onKeyDown={handleKeyDown}
      className="bg-secondary/75 dark:bg-secondary/55 relative mb-3 flex gap-2 rounded-full border border-border/50 p-1 shadow-sm backdrop-blur-sm dark:border-border/85"
    >
      {/* Animated Pill Background */}
      <div
        className="bg-card/95 dark:bg-card border-border/70 dark:border-border/90 absolute top-1 start-1 h-[calc(100%-8px)] rounded-full border shadow-sm"
        style={{
          transitionProperty: 'transform, width, opacity',
          transitionDuration: SEARCH_WIDGET_CONFIG.CSS_DURATION,
          transitionTimingFunction: SEARCH_WIDGET_CONFIG.CSS_EASING,
          ...pillStyle,
        }}
      />

      {Array.from({ length: roomCount }).map((_, index) => {
        const isActive = activeRoom === index
        const roomLabel = t('roomLabel', { index: index + 1 })
        const showRemove = canRemoveRoom && isActive

        return (
          <motion.div
            key={index}
            ref={el => {
              tabRefs.current[index] = el
            }}
            layout
            transition={layoutTransition}
            className="relative z-10"
          >
            <div className="flex items-center rounded-full">
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={roomLabel}
                tabIndex={isActive ? 0 : -1}
                onClick={() => onRoomChange(index)}
                className={cn(
                  'cursor-pointer rounded-full py-1.5 ps-4 text-sm font-medium transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                  showRemove ? 'pe-2' : 'pe-4'
                )}
              >
                {roomLabel}
              </button>

              <RoomRemoveAction
                isVisible={showRemove}
                ariaLabel={`${t('removeRoom')} ${roomLabel}`}
                onRemove={() => onRemoveRoom(index)}
                prefersReducedMotion={prefersReducedMotion}
                expandedWidth={34}
                className="hover:bg-destructive/10 hover:text-destructive text-muted-foreground flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors"
                iconClassName="h-4 w-4"
              />
            </div>
          </motion.div>
        )
      })}

      {canAddRoom && (
        <motion.button
          layout
          type="button"
          onClick={onAddRoom}
          aria-label={t('addRoom')}
          transition={layoutTransition}
          className="text-primary hover:bg-primary/10 relative z-10 flex h-9 w-9 shrink-0 self-center cursor-pointer items-center justify-center rounded-full transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
        </motion.button>
      )}
    </div>
  )
}
