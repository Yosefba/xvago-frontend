'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { RoomOccupancy } from '../../types/general'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { Baby, Plus, Users, Minus, X, ChevronDown } from 'lucide-react'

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

interface ChildAgeSelectorProps {
  age: number
  childIndex: number
  maxChildAge: number
  onAgeChange: (age: number) => void
  onRemove: () => void
  variant?: 'mobile' | 'desktop'
}

interface RoomCardProps {
  room: RoomOccupancy
  roomIndex: number
  canRemove: boolean
  maxGuestsPerRoom: number
  maxChildAge: number
  onAdultsChange: (delta: number) => void
  onAddChild: () => void
  onRemoveChild: (childIndex: number) => void
  onChildAgeChange: (childIndex: number, age: number) => void
  onRemoveRoom: () => void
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

const ChildAgeSelector: React.FC<ChildAgeSelectorProps> = ({
  age,
  childIndex,
  maxChildAge,
  onAgeChange,
  onRemove,
  variant = 'desktop',
}) => {
  const t = useTranslations('occupancyPicker')
  const isMobile = variant === 'mobile'

  return (
    <div className={cn('flex items-center gap-1.5', isMobile ? 'mb-1.5 pl-18' : 'mb-0 pl-16')}>
      <div
        className={cn(
          'text-foreground/90 font-medium',
          isMobile ? 'min-w-[92px] text-sm' : 'min-w-[72px] text-sm'
        )}
      >
        {t('childAge', { index: childIndex + 1 })}
      </div>

      {isMobile ? (
        // Native select for mobile - better UX with native picker
        <select
          value={age.toString()}
          onChange={e => onAgeChange(Number(e.target.value))}
          className={cn(
            'border-input bg-background text-foreground h-10 flex-1 rounded-md border px-3 py-2 text-[0.9375rem] font-medium',
            'focus:ring-ring focus:ring-2 focus:ring-offset-2 focus:outline-none'
          )}
        >
          {Array.from({ length: maxChildAge + 1 }, (_, i) => i).map(ageOption => (
            <option key={ageOption} value={ageOption.toString()}>
              {t('years', { count: ageOption })}
            </option>
          ))}
        </select>
      ) : (
        // DropdownMenu for desktop - better control and styling
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'bg-background text-foreground flex-1 justify-between text-sm font-medium'
              )}
            >
              <span>{t('years', { count: age })}</span>
              <ChevronDown className={cn('h-4 w-4 opacity-50')} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="z-2500 max-h-[300px] overflow-y-auto"
            data-search-widget-nested-portal
          >
            <DropdownMenuRadioGroup
              value={age.toString()}
              onValueChange={(value: string) => onAgeChange(Number(value))}
            >
              {Array.from({ length: maxChildAge + 1 }, (_, i) => i).map(ageOption => (
                <DropdownMenuRadioItem key={ageOption} value={ageOption.toString()}>
                  {t('years', { count: ageOption })}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <Button
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className={cn(
          'text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full',
          isMobile ? 'h-9 w-9' : 'h-8 w-8'
        )}
      >
        <X className={isMobile ? 'h-4.5 w-4.5' : 'h-4 w-4'} />
      </Button>
    </div>
  )
}

const RoomCard: React.FC<RoomCardProps> = ({
  room,
  roomIndex,
  canRemove,
  maxGuestsPerRoom,
  maxChildAge,
  onAdultsChange,
  onAddChild,
  onRemoveChild,
  onChildAgeChange,
  onRemoveRoom,
  variant = 'desktop',
}) => {
  const t = useTranslations('occupancyPicker')
  const isMobile = variant === 'mobile'
  const maxAdults = 6
  const maxChildren = 4
  const totalGuests = room.adults + room.children.length
  const canAddAdult = totalGuests < maxGuestsPerRoom && room.adults < maxAdults
  const canAddChild = totalGuests < maxGuestsPerRoom && room.children.length < maxChildren
  const canRemoveAdult = room.adults > 1

  return (
    <Card className={'border-border mb-2 rounded-2xl border p-4 shadow-none'}>
      <div className={`flex items-center justify-between ${isMobile ? 'mb-2.5' : 'mb-2'}`}>
        <h3 className={'text-foreground font-semibold'}>
          {t('roomLabel', { index: roomIndex + 1 })}
        </h3>
        {canRemove && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onRemoveRoom}
            className={` ${isMobile ? 'rounded-xl px-2 py-0.75 text-[0.8125rem] font-semibold' : 'rounded px-1.5 py-0.5 text-xs font-medium'} text-destructive hover:bg-destructive/10 min-w-0`}
          >
            {t('removeRoom')}
          </Button>
        )}
      </div>

      <Counter
        label={t('adults')}
        caption={t('adultsCaption')}
        value={room.adults}
        onIncrement={() => onAdultsChange(1)}
        onDecrement={() => onAdultsChange(-1)}
        disabled={{ increment: !canAddAdult, decrement: !canRemoveAdult }}
        icon={<Users className={`size-5`} />}
        variant={variant}
      />

      <Counter
        label={t('children')}
        caption={t('childrenCaption')}
        value={room.children.length}
        onIncrement={onAddChild}
        onDecrement={() => onRemoveChild(room.children.length - 1)}
        disabled={{ increment: !canAddChild, decrement: room.children.length === 0 }}
        icon={<Baby className={'size-5'} />}
        variant={variant}
      />

      {room.children.length > 0 && (
        <div className={`mt-1 flex flex-col ${isMobile ? 'gap-0' : 'gap-1.5'}`}>
          {room.children.map((age, childIndex) => (
            <ChildAgeSelector
              key={childIndex}
              age={age}
              childIndex={childIndex}
              maxChildAge={maxChildAge}
              onAgeChange={age => onChildAgeChange(childIndex, age)}
              onRemove={() => onRemoveChild(childIndex)}
              variant={variant}
            />
          ))}
        </div>
      )}
    </Card>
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
  const t = useTranslations('occupancyPicker')
  const isMobile = variant === 'mobile'
  const maxAdults = 6
  const maxChildren = 4

  const updateRoom = (roomIndex: number, updates: Partial<RoomOccupancy>) => {
    const newConfig = [...occupancy]
    newConfig[roomIndex] = { ...newConfig[roomIndex], ...updates }
    onOccupancyChange(newConfig)
  }

  const changeAdults = (roomIndex: number, delta: number) => {
    const room = occupancy[roomIndex]
    const totalGuests = room.adults + room.children.length
    const newAdults = room.adults + delta

    if (newAdults < 1 || newAdults > maxAdults) return
    if (delta > 0 && totalGuests >= maxGuestsPerRoom) return

    updateRoom(roomIndex, { adults: newAdults })
  }

  const addChild = (roomIndex: number) => {
    const room = occupancy[roomIndex]
    const totalGuests = room.adults + room.children.length

    if (totalGuests < maxGuestsPerRoom && room.children.length < maxChildren) {
      updateRoom(roomIndex, { children: [...room.children, 0] })
    }
  }

  const removeChild = (roomIndex: number, childIndex: number) => {
    const room = occupancy[roomIndex]
    const newChildren = room.children.filter((_, i) => i !== childIndex)
    updateRoom(roomIndex, { children: newChildren })
  }

  const updateChildAge = (roomIndex: number, childIndex: number, age: number) => {
    const room = occupancy[roomIndex]
    const newChildren = [...room.children]
    newChildren[childIndex] = age
    updateRoom(roomIndex, { children: newChildren })
  }

  const addRoom = () => {
    if (occupancy.length < maxRooms) {
      onOccupancyChange([...occupancy, { adults: 2, children: [] }])
    }
  }

  const removeRoom = (roomIndex: number) => {
    if (occupancy.length > 1) {
      onOccupancyChange(occupancy.filter((_, i) => i !== roomIndex))
    }
  }

  return (
    <>
      {occupancy.map((room, roomIndex) => (
        <RoomCard
          key={roomIndex}
          room={room}
          roomIndex={roomIndex}
          canRemove={occupancy.length > 1}
          maxGuestsPerRoom={maxGuestsPerRoom}
          maxChildAge={maxChildAge}
          onAdultsChange={delta => changeAdults(roomIndex, delta)}
          onAddChild={() => addChild(roomIndex)}
          onRemoveChild={childIndex => removeChild(roomIndex, childIndex)}
          onChildAgeChange={(childIndex, age) => updateChildAge(roomIndex, childIndex, age)}
          onRemoveRoom={() => removeRoom(roomIndex)}
          variant={variant}
        />
      ))}

      {/* Add Room Button */}
      {occupancy.length < maxRooms && (
        <Button
          variant="secondary"
          size="lg"
          onClick={addRoom}
          className={cn(
            'w-full border text-left font-semibold transition-colors',
            isMobile ? 'mb-2.5 rounded-lg py-3 text-[0.95rem]' : 'rounded-xl py-2.5 text-sm'
          )}
        >
          <Plus className={cn('mr-2', isMobile ? 'h-5 w-5' : 'h-4 w-4')} />
          {t('addRoom')}
        </Button>
      )}
    </>
  )
}
