'use client'

import React, { useRef, useEffect, useCallback } from 'react'
import type { SizeConfig } from './types'

interface DestinationInputProps {
  value: string
  onChange: (value: string) => void
  onFocus: () => void
  onBlur?: () => void
  isActive: boolean
  config: SizeConfig
  placeholder?: string
  ariaLabel?: string
}

export function DestinationInput({
  value,
  onChange,
  onFocus,
  onBlur,
  isActive,
  config,
  placeholder,
  ariaLabel,
}: DestinationInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  // Focus input when tab becomes active - fix race condition with cleanup
  useEffect(() => {
    if (!isActive) return

    let cancelled = false

    // Use requestAnimationFrame instead of setTimeout for proper cleanup
    const frameId = requestAnimationFrame(() => {
      if (!cancelled && inputRef.current) {
        inputRef.current.focus()
      }
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frameId)
    }
  }, [isActive])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.value)
    },
    [onChange]
  )

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault() // Prevent accidental form submissions
    }
  }, [])

  // Stop click propagation to prevent parent tab from toggling when clicking input
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
  }, [])

  return (
    <input
      ref={inputRef}
      type="text"
      role="combobox"
      aria-expanded={isActive}
      aria-autocomplete="list"
      aria-controls="search-results-listbox"
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={value}
      onChange={handleChange}
      onClick={handleClick}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={handleKeyDown}
      className="text-foreground disabled:text-muted-foreground placeholder:text-muted-foreground flex-1 cursor-pointer border-none bg-transparent p-0 font-semibold outline-none"
      style={{ fontSize: config.fontSize }}
    />
  )
}
