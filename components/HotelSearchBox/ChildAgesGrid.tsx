'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { X, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ChildAgesGridProps {
  childAges: number[]
  maxChildAge: number
  onAgeChange: (index: number, age: number) => void
  onRemove: (index: number) => void
  variant?: 'mobile' | 'desktop'
}

export function ChildAgesGrid({
  childAges,
  maxChildAge,
  onAgeChange,
  onRemove,
  variant = 'desktop',
}: ChildAgesGridProps) {
  const t = useTranslations('occupancyPicker')
  const isMobile = variant === 'mobile'

  if (childAges.length === 0) {
    return null
  }

  if (isMobile) {
    return (
      <div className="mt-2 grid grid-cols-2 gap-2">
        {childAges.map((age, index) => (
          <MobileChildAgeCell
            key={index}
            age={age}
            childIndex={index}
            maxChildAge={maxChildAge}
            onAgeChange={newAge => onAgeChange(index, newAge)}
            onRemove={() => onRemove(index)}
            t={t}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {childAges.map((age, index) => (
        <DesktopChildAgeChip
          key={index}
          age={age}
          childIndex={index}
          maxChildAge={maxChildAge}
          onAgeChange={newAge => onAgeChange(index, newAge)}
          onRemove={() => onRemove(index)}
          t={t}
        />
      ))}
    </div>
  )
}

interface ChildAgeCellProps {
  age: number
  childIndex: number
  maxChildAge: number
  onAgeChange: (age: number) => void
  onRemove: () => void
  t: ReturnType<typeof useTranslations<'occupancyPicker'>>
}

function MobileChildAgeCell({
  age,
  childIndex,
  maxChildAge,
  onAgeChange,
  onRemove,
  t,
}: ChildAgeCellProps) {
  return (
    <div className="bg-muted/50 flex flex-col gap-1 rounded-lg p-2">
      <div className="text-muted-foreground text-xs font-medium">
        {t('childAge', { index: childIndex + 1 })}
      </div>
      <div className="flex items-center gap-1">
        <select
          value={age.toString()}
          onChange={e => onAgeChange(Number(e.target.value))}
          className={cn(
            'border-input bg-background text-foreground h-9 flex-1 rounded-md border px-2 text-sm font-medium',
            'focus:ring-ring focus:ring-2 focus:ring-offset-1 focus:outline-none'
          )}
        >
          {Array.from({ length: maxChildAge + 1 }, (_, i) => i).map(ageOption => (
            <option key={ageOption} value={ageOption.toString()}>
              {t('years', { count: ageOption })}
            </option>
          ))}
        </select>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive h-8 w-8 shrink-0 rounded-full"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}

function DesktopChildAgeChip({
  age,
  childIndex,
  maxChildAge,
  onAgeChange,
  onRemove,
  t,
}: ChildAgeCellProps) {
  return (
    <div className="border-border bg-card group relative flex h-9 items-center gap-2 rounded-full border pr-2 pl-3 shadow-sm transition-shadow hover:shadow-md">
      <span className="text-muted-foreground text-xs font-medium">
        {t('childAge', { index: childIndex + 1 })}
      </span>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="bg-muted hover:bg-accent text-foreground flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors"
          >
            {t('years', { count: age })}
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="z-2500 max-h-[300px] overflow-y-auto"
          data-search-widget-nested-portal
        >
          <DropdownMenuRadioGroup
            value={age.toString()}
            onValueChange={value => onAgeChange(Number(value))}
          >
            {Array.from({ length: maxChildAge + 1 }, (_, i) => i).map(ageOption => (
              <DropdownMenuRadioItem key={ageOption} value={ageOption.toString()}>
                {t('years', { count: ageOption })}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <button
        type="button"
        onClick={onRemove}
        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive flex h-5 w-5 items-center justify-center rounded-full transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}
