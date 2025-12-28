'use client'

import React, { useRef, useEffect, useCallback } from 'react'
import type { SizeConfig } from './types'

interface DestinationInputProps {
  value: string
  onChange: (value: string) => void
  onFocus: () => void
  isActive: boolean
  config: SizeConfig
  placeholder?: string
}

export function DestinationInput({
  value,
  onChange,
  onFocus,
  isActive,
  config,
  placeholder,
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

  const defaultPlaceholder = config.showCaptions ? 'Search destinations...' : 'Destination'

  return (
    <input
      ref={inputRef}
      type="text"
      role="combobox"
      aria-expanded={isActive}
      aria-autocomplete="list"
      aria-controls="search-results-listbox"
      aria-label="Search destination"
      placeholder={placeholder ?? defaultPlaceholder}
      value={value}
      onChange={handleChange}
      onClick={handleClick}
      onFocus={onFocus}
      onKeyDown={handleKeyDown}
      className="flex-1 cursor-pointer border-none bg-transparent p-0 font-semibold outline-none placeholder:opacity-70"
      style={{ fontSize: config.fontSize }}
    />
  )
}
