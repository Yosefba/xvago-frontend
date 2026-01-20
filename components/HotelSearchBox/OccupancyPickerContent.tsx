'use client'

import React, { useState, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { RoomOccupancy } from '../../types/general'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Baby, Plus, Users, Minus } from 'lucide-react'
import { RoomTabs } from './RoomTabs'
import { ChildAgesGrid } from './ChildAgesGrid'
import { AnimatePresence, motion } from 'framer-motion'

interface OccupancyPickerContentProps {
  occupancy: RoomOccupancy[]
  onOccupancyChange: (occupancy: RoomOccupancy[]) => void
  maxRooms?: number
  maxGuestsPerRoom?: number
  maxChildAge?: number
  variant?: 'mobile' | 'desktop'
}

interface CounterProps {
  label: string
  caption?: string
  value: number
  onIncrement: () => void
  onDecrement: () => void
  disabled?: { increment: boolean; decrement: boolean }
  icon: React.ReactNode
  variant?: 'mobile' | 'desktop'
}

const Counter: React.FC<CounterProps> = ({
  label,
  caption,
  value,
  onIncrement,
  onDecrement,
  disabled,
  icon,
  variant = 'desktop',
}) => {
  const isMobile = variant === 'mobile'

  return (
    <div className={cn('flex items-center justify-between', isMobile ? 'mb-2.5' : 'mb-2')}>
      <div className={cn('flex items-center', 'gap-1.5')}>
        {icon}
        <div>
          <div
            className={cn(
              'text-foreground font-semibold tracking-tight',
              isMobile ? 'text-[1rem]' : 'text-sm'
            )}
          >
            {label}
          </div>
          {caption && (
            <div className={cn('text-muted-foreground mt-0.5 text-xs leading-snug')}>{caption}</div>
          )}
        </div>
      </div>
      <div className={cn('flex items-center', 'gap-1')}>
        <Button
          variant="outline"
          size="icon"
          onClick={onDecrement}
          disabled={disabled?.decrement}
          className={cn(
            'border-border hover:bg-accent/50 rounded-full border',
            isMobile ? 'h-9 w-9' : 'h-8 w-8',
            disabled?.decrement && 'border-border/50 opacity-30'
          )}
        >
          <Minus className={isMobile ? 'h-4.5 w-4.5' : 'h-4 w-4'} />
        </Button>
        <div
          className={cn(
            'text-foreground text-center font-semibold',
            isMobile ? 'min-w-[40px] text-base' : 'min-w-[36px] text-[0.95rem]'
          )}
        >
          {value}
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={onIncrement}
          disabled={disabled?.increment}
          className={cn(
            'border-border hover:bg-accent/50 rounded-full border',
            isMobile ? 'h-9 w-9' : 'h-8 w-8',
            disabled?.increment && 'border-border/50 opacity-30'
          )}
        >
          <Plus className={isMobile ? 'h-4.5 w-4.5' : 'h-4 w-4'} />
        </Button>
      </div>
    </div>
  )
}

interface RoomContentProps {
  room: RoomOccupancy
  maxGuestsPerRoom: number
  maxChildAge: number
  onAdultsChange: (delta: number) => void
  onAddChild: () => void
  onRemoveChild: (childIndex: number) => void
  onChildAgeChange: (childIndex: number, age: number) => void
  variant?: 'mobile' | 'desktop'
}

const RoomContent: React.FC<RoomContentProps> = ({
  room,
  maxGuestsPerRoom,
  maxChildAge,
  onAdultsChange,
  onAddChild,
  onRemoveChild,
  onChildAgeChange,
  variant = 'desktop',
}) => {
  const t = useTranslations('occupancyPicker')
  const maxAdults = 6
  const maxChildren = 4
  const totalGuests = room.adults + room.children.length
  const canAddAdult = totalGuests < maxGuestsPerRoom && room.adults < maxAdults
  const canAddChild = totalGuests < maxGuestsPerRoom && room.children.length < maxChildren
  const canRemoveAdult = room.adults > 1

  return (
    <div>
      {/* Adults Counter */}
      <Counter
        label={t('adults')}
        caption={t('adultsCaption')}
        value={room.adults}
        onIncrement={() => onAdultsChange(1)}
        onDecrement={() => onAdultsChange(-1)}
        disabled={{ increment: !canAddAdult, decrement: !canRemoveAdult }}
        icon={<Users className="size-5" />}
        variant={variant}
      />

      {/* Children Counter */}
      <Counter
        label={t('children')}
        caption={t('childrenCaption')}
        value={room.children.length}
        onIncrement={onAddChild}
        onDecrement={() => onRemoveChild(room.children.length - 1)}
        disabled={{ increment: !canAddChild, decrement: room.children.length === 0 }}
        icon={<Baby className="size-5" />}
        variant={variant}
      />

      {/* Child Ages Grid */}
      <ChildAgesGrid
        childAges={room.children}
        maxChildAge={maxChildAge}
        onAgeChange={onChildAgeChange}
        onRemove={onRemoveChild}
        variant={variant}
      />
    </div>
  )
}

export const OccupancyPickerContent: React.FC<OccupancyPickerContentProps> = ({
  occupancy,
  onOccupancyChange,
  maxRooms = 5,
  maxGuestsPerRoom = 10,
  maxChildAge = 17,
  variant = 'desktop',
}) => {
  const [activeRoom, setActiveRoom] = useState(0)
  const maxAdults = 6
  const maxChildren = 4

  const updateRoom = useCallback(
    (roomIndex: number, updates: Partial<RoomOccupancy>) => {
      const newConfig = [...occupancy]
      newConfig[roomIndex] = { ...newConfig[roomIndex], ...updates }
      onOccupancyChange(newConfig)
    },
    [occupancy, onOccupancyChange]
  )

  const changeAdults = useCallback(
    (roomIndex: number, delta: number) => {
      const room = occupancy[roomIndex]
      const totalGuests = room.adults + room.children.length
      const newAdults = room.adults + delta

      if (newAdults < 1 || newAdults > maxAdults) return
      if (delta > 0 && totalGuests >= maxGuestsPerRoom) return

      updateRoom(roomIndex, { adults: newAdults })
    },
    [occupancy, maxGuestsPerRoom, updateRoom]
  )

  const addChild = useCallback(
    (roomIndex: number) => {
      const room = occupancy[roomIndex]
      const totalGuests = room.adults + room.children.length

      if (totalGuests < maxGuestsPerRoom && room.children.length < maxChildren) {
        updateRoom(roomIndex, { children: [...room.children, 0] })
      }
    },
    [occupancy, maxGuestsPerRoom, updateRoom]
  )

  const removeChild = useCallback(
    (roomIndex: number, childIndex: number) => {
      const room = occupancy[roomIndex]
      const newChildren = room.children.filter((_, i) => i !== childIndex)
      updateRoom(roomIndex, { children: newChildren })
    },
    [occupancy, updateRoom]
  )

  const updateChildAge = useCallback(
    (roomIndex: number, childIndex: number, age: number) => {
      const room = occupancy[roomIndex]
      const newChildren = [...room.children]
      newChildren[childIndex] = age
      updateRoom(roomIndex, { children: newChildren })
    },
    [occupancy, updateRoom]
  )

  const addRoom = useCallback(() => {
    if (occupancy.length < maxRooms) {
      const newOccupancy = [...occupancy, { adults: 2, children: [] }]
      onOccupancyChange(newOccupancy)
      // Auto-switch to the new room
      setActiveRoom(newOccupancy.length - 1)
    }
  }, [occupancy, maxRooms, onOccupancyChange])

  const removeRoom = useCallback(
    (roomIndex: number) => {
      if (occupancy.length > 1) {
        // If removing the active room, switch to the previous one (or next if removing first)
        if (roomIndex === activeRoom) {
          const newActiveRoom = roomIndex > 0 ? roomIndex - 1 : 0
          setActiveRoom(newActiveRoom)
        } else if (roomIndex < activeRoom) {
          // If removing a room before the active one, adjust the index
          setActiveRoom(activeRoom - 1)
        }
        onOccupancyChange(occupancy.filter((_, i) => i !== roomIndex))
      }
    },
    [occupancy, activeRoom, onOccupancyChange]
  )

  // Ensure activeRoom is valid
  const validActiveRoom = Math.min(activeRoom, occupancy.length - 1)
  const currentRoom = occupancy[validActiveRoom]

  return (
    <>
      {/* Room Tabs */}
      <RoomTabs
        roomCount={occupancy.length}
        activeRoom={validActiveRoom}
        onRoomChange={setActiveRoom}
        onAddRoom={addRoom}
        onRemoveRoom={removeRoom}
        canAddRoom={occupancy.length < maxRooms}
        canRemoveRoom={occupancy.length > 1}
        variant={variant}
      />

      {/* Active Room Content with Animation */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={validActiveRoom}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        >
          <RoomContent
            room={currentRoom}
            maxGuestsPerRoom={maxGuestsPerRoom}
            maxChildAge={maxChildAge}
            onAdultsChange={delta => changeAdults(validActiveRoom, delta)}
            onAddChild={() => addChild(validActiveRoom)}
            onRemoveChild={childIndex => removeChild(validActiveRoom, childIndex)}
            onChildAgeChange={(childIndex, age) => updateChildAge(validActiveRoom, childIndex, age)}
            variant={variant}
          />
        </motion.div>
      </AnimatePresence>
    </>
  )
}
