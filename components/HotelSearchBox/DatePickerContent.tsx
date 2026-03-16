'use client'

import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getDirection } from '@/i18n/shared'
import {
  formatDate as serializeDate,
  getCalendarAnchorMonth,
  parseDate as parseSearchDate,
} from '@/lib/search/dates'

interface DatePickerContentProps {
  checkIn?: Date | null
  checkOut?: Date | null
  onDatesChange?: (checkIn: Date | null, checkOut: Date | null) => void
  showTabs?: boolean
  enableTouchGestures?: boolean
  compact?: boolean
}

interface HoveredDateState {
  date: Date
  selectionKey: string
}

// WEEK_DAYS is now handled within the component to support localization

export const DatePickerContent: React.FC<DatePickerContentProps> = ({
  checkIn: controlledCheckIn = null,
  checkOut: controlledCheckOut = null,
  onDatesChange,
}) => {
  const t = useTranslations('search.datePicker')
  const locale = useLocale()
  const isRTL = getDirection(locale) === 'rtl'
  const checkIn = controlledCheckIn ?? null
  const checkOut = controlledCheckOut ?? null
  const [hoveredDate, setHoveredDate] = useState<HoveredDateState | null>(null)
  const checkInKey = serializeDate(checkIn)
  const checkOutKey = serializeDate(checkOut)
  const selectionKey = `${checkInKey}:${checkOutKey}`
  const anchorMonth = useMemo(
    () => getCalendarAnchorMonth(parseSearchDate(checkInKey), parseSearchDate(checkOutKey)),
    [checkInKey, checkOutKey]
  )
  const [currentMonth, setCurrentMonth] = useState<Date>(() => anchorMonth)
  const [isMobile, setIsMobile] = useState<boolean>(false)

  const WEEK_DAYS = useMemo(
    () => [
      t('days.sunday'),
      t('days.monday'),
      t('days.tuesday'),
      t('days.wednesday'),
      t('days.thursday'),
      t('days.friday'),
      t('days.saturday'),
    ],
    [t]
  )
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const effectiveHoveredDate = useMemo(() => {
    if (!hoveredDate || hoveredDate.selectionKey !== selectionKey) {
      return null
    }

    return hoveredDate.date
  }, [hoveredDate, selectionKey])

  const emitChange = useCallback(
    (nextCheckIn: Date | null, nextCheckOut: Date | null) => {
      onDatesChange?.(nextCheckIn, nextCheckOut)
    },
    [onDatesChange]
  )

  const isSameDay = (d1: Date | null, d2: Date | null) => {
    if (!d1 || !d2) return false
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    )
  }

  const isInRange = (date: Date | null) => {
    if (!date || !checkIn || !checkOut) return false
    return date > checkIn && date < checkOut
  }

  const isHoverPreview = (date: Date | null) => {
    if (!date || !checkIn || checkOut || !effectiveHoveredDate) return false
    return date > checkIn && date <= effectiveHoveredDate
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: Array<Date | null> = []
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }
    return days
  }

  const handleDateClick = (date: Date) => {
    if (date < today) return

    let nextCheckIn = checkIn
    let nextCheckOut = checkOut

    if (!checkIn || (checkIn && checkOut)) {
      nextCheckIn = date
      nextCheckOut = null
    } else if (date > checkIn) {
      nextCheckOut = date
    } else {
      nextCheckIn = date
      nextCheckOut = null
    }

    setHoveredDate(null)
    emitChange(nextCheckIn, nextCheckOut)
  }

  const formatSelectedDate = (date: Date | null) => {
    if (!date) return t('select')
    return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
  }

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  }

  const getWeekendRange = useCallback(
    (weeksFromNow: number = 0) => {
      const base = new Date(today)
      base.setDate(base.getDate() + weeksFromNow * 7)
      const currentDay = base.getDay()
      const daysUntilFriday = (5 - currentDay + 7) % 7
      const friday = new Date(base)
      friday.setDate(base.getDate() + daysUntilFriday)
      const sunday = new Date(friday)
      sunday.setDate(friday.getDate() + 2)
      return { start: friday, end: sunday }
    },
    [today]
  )

  const isMonthVisibleInDesktopViewport = useCallback(
    (date: Date) => {
      const currentMonthIndex = currentMonth.getFullYear() * 12 + currentMonth.getMonth()
      const targetMonthIndex = date.getFullYear() * 12 + date.getMonth()
      return targetMonthIndex >= currentMonthIndex && targetMonthIndex <= currentMonthIndex + 1
    },
    [currentMonth]
  )

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const prevMonth = () => {
    const prev = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    if (prev >= new Date(today.getFullYear(), today.getMonth())) {
      setCurrentMonth(prev)
    }
  }

  const getRangeEdgeClasses = useCallback(
    (isStart: boolean, isEnd: boolean, hasRange: boolean) => {
      if (isStart && hasRange) {
        return isRTL ? 'rounded-r-lg rounded-l-none' : 'rounded-l-lg rounded-r-none'
      }
      if (isStart) {
        return 'rounded-lg'
      }
      if (isEnd) {
        return isRTL ? 'rounded-r-none rounded-l-lg' : 'rounded-l-none rounded-r-lg'
      }
      return ''
    },
    [isRTL]
  )

  const renderMonth = (monthOffset: number = 0) => {
    const monthDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + monthOffset)
    const days = getDaysInMonth(monthDate)

    return (
      <div className="min-w-[220px] flex-1 px-2">
        <div className="text-foreground mb-4 text-center text-sm font-semibold tracking-tight sm:text-base">
          {formatMonthYear(monthDate)}
        </div>
        <div className="grid grid-cols-7 gap-0">
          {WEEK_DAYS.map(day => (
            <div
              key={day}
              className="text-foreground py-1 text-center text-[11px] font-semibold tracking-[0.08em] uppercase"
            >
              {day}
            </div>
          ))}
          {days.map((date, idx) => {
            if (!date) return <div key={`empty-${idx}`} className="h-10" />

            const isPast = date < today
            const isSelected = isSameDay(date, checkIn) || isSameDay(date, checkOut)
            const inRange = isInRange(date)
            const inHoverRange = isHoverPreview(date)
            const isToday = isSameDay(date, today)
            const isStart = isSameDay(date, checkIn)
            const isEnd = isSameDay(date, checkOut)

            return (
              <button
                key={idx}
                onClick={() => handleDateClick(date)}
                onMouseEnter={() => {
                  if (checkIn && !checkOut && date >= checkIn) {
                    setHoveredDate({ date, selectionKey })
                  }
                }}
                onMouseLeave={() => setHoveredDate(null)}
                disabled={isPast}
                className={`group relative h-10 w-full text-sm leading-none font-semibold transition-all duration-200 ${
                  isPast
                    ? 'text-muted-foreground/50 cursor-not-allowed opacity-70'
                    : 'text-foreground cursor-pointer'
                } ${isSelected ? 'bg-primary text-primary-foreground z-10 scale-105 shadow-lg' : ''} ${
                  inRange || inHoverRange ? 'bg-primary/10 text-primary' : ''
                } ${
                  !isSelected && !inRange && !inHoverRange && !isPast
                    ? 'hover:border-primary hover:bg-muted focus-visible:outline-primary/60 rounded-lg hover:scale-105 hover:border focus-visible:outline-2'
                    : ''
                } ${isToday && !isSelected ? 'bg-primary/5 text-primary font-extrabold' : ''} ${getRangeEdgeClasses(
                  isStart,
                  isEnd,
                  Boolean(checkOut || inHoverRange)
                )} ${(inRange || inHoverRange) && !isStart && !isEnd ? 'rounded-none' : ''}`}
              >
                {date.getDate()}
                {isToday && !isSelected && (
                  <div className="bg-primary absolute start-1/2 bottom-1 h-1 w-1 -translate-x-1/2 transform rounded-full" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  const renderMobileMonths = () => {
    const months: React.ReactElement[] = []
    for (let i = 0; i < 12; i++) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() + i)
      const days = getDaysInMonth(monthDate)
      months.push(
        <div key={i} className="mb-6">
          <div className="text-foreground text-md top-8 z-20 mb-3 px-4 py-2 text-start font-semibold tracking-tight sm:top-10">
            {formatMonthYear(monthDate)}
          </div>
          <div className="grid grid-cols-7 gap-0 px-2">
            {days.map((date, idx) => {
              if (!date) return <div key={`empty-${idx}`} className="h-10" />

              const isPast = date < today
              const isSelected = isSameDay(date, checkIn) || isSameDay(date, checkOut)
              const inRange = isInRange(date)
              const isToday = isSameDay(date, today)
              const isStart = isSameDay(date, checkIn)
              const isEnd = isSameDay(date, checkOut)

              return (
                <button
                  key={idx}
                  onClick={() => handleDateClick(date)}
                  disabled={isPast}
                  className={`relative h-10 w-full text-sm leading-none font-semibold transition-all duration-200 ${
                    isPast
                      ? 'text-muted-foreground/50 cursor-not-allowed opacity-70'
                      : 'text-foreground cursor-pointer'
                  } ${isSelected ? 'bg-primary text-primary-foreground z-10 scale-105 shadow-lg' : ''} ${
                    inRange ? 'bg-primary/10 text-primary' : ''
                  } ${
                    !isSelected && !inRange && !isPast
                      ? 'active:bg-muted focus-visible:outline-primary/60 rounded-lg focus-visible:outline-2 active:scale-95'
                      : ''
                  } ${isToday && !isSelected ? 'bg-primary/5 text-primary font-extrabold' : ''} ${getRangeEdgeClasses(
                    isStart,
                    isEnd,
                    Boolean(checkOut)
                  )} ${inRange && !isStart && !isEnd ? 'rounded-none' : ''}`}
                >
                  {date.getDate()}
                  {isToday && !isSelected && (
                    <div className="bg-primary absolute start-1/2 bottom-1 h-1 w-1 -translate-x-1/2 transform rounded-full" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )
    }
    return months
  }

  return (
    <div className="bg-card w-full">
      {/* Horizontal Date Selection Bar (desktop only) */}
      {!isMobile && (
        <div className="bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="border-border bg-card hover:border-primary flex min-w-[120px] flex-1 flex-col items-start rounded-lg border p-2 transition-all hover:shadow-sm">
              <span className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
                {t('checkIn')}
              </span>
              <span className="text-foreground text-sm font-semibold">
                {formatSelectedDate(checkIn)}
              </span>
            </div>

            <div className="text-muted-foreground/70 text-base font-semibold">
              {isRTL ? '←' : '→'}
            </div>

            <div className="border-border bg-card hover:border-primary flex min-w-[120px] flex-1 flex-col items-start rounded-lg border p-2 transition-all hover:shadow-sm">
              <span className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
                {t('checkOut')}
              </span>
              <span className="text-foreground text-sm font-semibold">
                {formatSelectedDate(checkOut)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Calendar */}
      <div>
        {/* Desktop: Two Months Horizontal with Navigation */}
        {!isMobile && (
          <>
            <div className="relative mb-3">
              <div className="flex items-center justify-between">
                <button
                  onClick={prevMonth}
                  className="hover:bg-muted cursor-pointer rounded-lg p-1.5 transition-colors disabled:opacity-30"
                  disabled={currentMonth <= new Date(today.getFullYear(), today.getMonth())}
                >
                  {isRTL ? (
                    <ChevronRight className="h-5 w-5" />
                  ) : (
                    <ChevronLeft className="h-5 w-5" />
                  )}
                </button>
                <button
                  onClick={nextMonth}
                  className="hover:bg-muted cursor-pointer rounded-lg p-1.5 transition-colors"
                >
                  {isRTL ? (
                    <ChevronLeft className="h-5 w-5" />
                  ) : (
                    <ChevronRight className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              {renderMonth(0)}
              {renderMonth(1)}
            </div>
          </>
        )}

        {/* Mobile: Viewport */}
        {isMobile && (
          <div className="w-full">
            <div className="bg-card border-border/40 sticky top-0 z-30 border-b">
              <div className="grid grid-cols-7 gap-0 px-2">
                {WEEK_DAYS.map(day => (
                  <div
                    key={day}
                    className="text-foreground py-2.5 text-center text-[10px] font-bold tracking-[0.1em] uppercase"
                  >
                    {day}
                  </div>
                ))}
              </div>
            </div>
            {renderMobileMonths()}
          </div>
        )}

        {/* Quick Presets */}
        <div
          className={
            isMobile
              ? 'bg-card border-border sticky bottom-0 z-40 border-t py-2'
              : 'border-border mt-4 border-t pt-4'
          }
        >
          <div className="flex flex-wrap justify-center gap-1">
            {[
              {
                label: t('tonight'),
                getRange: () => {
                  const start = new Date(today)
                  const end = new Date(start)
                  end.setDate(end.getDate() + 1)
                  return { start, end }
                },
              },
              { label: t('weekend'), getRange: () => getWeekendRange(0) },
              { label: t('nextWeekend'), getRange: () => getWeekendRange(1) },
            ].map(preset => (
              <button
                key={preset.label}
                onClick={() => {
                  const { start, end } = preset.getRange()
                  if (!isMobile) {
                    const presetAnchorMonth = getCalendarAnchorMonth(start, end, start)
                    if (!isMonthVisibleInDesktopViewport(presetAnchorMonth)) {
                      setCurrentMonth(presetAnchorMonth)
                    }
                  }
                  setHoveredDate(null)
                  emitChange(start, end)
                }}
                className="border-border hover:border-foreground text-foreground/90 cursor-pointer rounded-full border px-3 py-2 text-[11px] font-semibold tracking-[0.06em] transition-all active:scale-95"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DatePickerContent
