'use client'

import React, { useEffect, useCallback } from 'react'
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

const tabsContainerClass =
  'mb-3 overflow-hidden rounded-full border border-border/60 bg-muted/35 p-0 shadow-xs'

function getTabShellClass(isActive: boolean) {
  return cn(
    'relative flex h-full min-h-11 shrink-0 self-stretch select-none items-center rounded-full border text-sm font-semibold whitespace-nowrap transition-[transform,color,background-color,border-color,box-shadow] [-webkit-tap-highlight-color:transparent]',
    isActive
      ? 'border-border/80 bg-background text-foreground shadow-sm'
      : 'border-transparent bg-transparent text-muted-foreground hover:border-border/50 hover:bg-accent/55 hover:text-foreground'
  )
}

const tabButtonClass =
  'flex h-full min-h-11 min-w-[5rem] items-center justify-center self-stretch rounded-full ps-3 py-2 outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-0'

const removeButtonClass =
  'me-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[transform,color,background-color] hover:bg-destructive/10 hover:text-destructive active:scale-[0.98] active:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-0'

const addButtonClass =
  'flex h-full min-h-11 w-11 shrink-0 self-stretch select-none items-center justify-center rounded-full border border-border/70 bg-background text-primary shadow-sm transition-[transform,color,background-color,border-color,box-shadow] [-webkit-tap-highlight-color:transparent] hover:border-primary/30 hover:bg-primary/5 hover:text-primary active:scale-[0.98] active:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-0'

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
    <div className={tabsContainerClass}>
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
                className="flex shrink-0 items-stretch self-stretch"
              >
                <div
                  className={getTabShellClass(isActive)}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={roomLabel}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => onRoomChange(index)}
                    className={cn(
                      tabButtonClass,
                      showRemove ? 'pe-1.5' : 'pe-3'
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
                    className={removeButtonClass}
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
              className={addButtonClass}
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
  const layoutTransition = prefersReducedMotion
    ? SEARCH_WIDGET_CONFIG.REDUCED_MOTION
    : SEARCH_WIDGET_CONFIG.PILL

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
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={handleKeyDown}
      className={cn(tabsContainerClass, 'flex items-stretch gap-2')}
    >
      {Array.from({ length: roomCount }).map((_, index) => {
        const isActive = activeRoom === index
        const roomLabel = t('roomLabel', { index: index + 1 })
        const showRemove = canRemoveRoom && isActive

        return (
          <motion.div
            key={index}
            layout
            transition={layoutTransition}
            className="flex items-stretch self-stretch"
          >
            <div className={getTabShellClass(isActive)}>
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={roomLabel}
                tabIndex={0}
                onFocus={() => onRoomChange(index)}
                onClick={() => onRoomChange(index)}
                className={cn(
                  tabButtonClass,
                  'cursor-pointer',
                  showRemove ? 'pe-1.5' : 'pe-3'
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
                className={removeButtonClass}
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
          className={addButtonClass}
        >
          <Plus className="h-4 w-4" />
        </motion.button>
      )}
    </div>
  )
}
