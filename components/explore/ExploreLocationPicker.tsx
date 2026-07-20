'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import Image from 'next/image'
import { ChevronDown, MapPin, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '@/components/ui/drawer'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useIsMobile } from '@/hooks/use-mobile'
import { useExploreLocationSearch, useReverseExploreLocation } from '@/hooks/useExplore'
import type { ExploreLocationSearchResult } from '@/lib/api/explore'
import { cn } from '@/lib/utils'
import { readRecentExploreLocations, writeRecentExploreLocation } from '@/lib/explore/recentLocations'

export function ExploreLocationPicker({
  label,
  onSelect,
  size = 'default',
}: {
  label: string
  onSelect: (location: ExploreLocationSearchResult) => void
  size?: 'default' | 'compact'
}) {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [debouncedInput, setDebouncedInput] = useState('')
  const [recentLocations, setRecentLocations] = useState<ExploreLocationSearchResult[]>([])
  const [currentLocationError, setCurrentLocationError] = useState<string | null>(null)
  const [resolvingCurrentLocation, setResolvingCurrentLocation] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const search = useExploreLocationSearch(debouncedInput, 6)
  const reverseLocation = useReverseExploreLocation()
  const results = search.data?.results ?? []
  const hasInput = inputValue.trim().length >= 2
  const showEmpty =
    debouncedInput.length >= 2 && !search.isLoading && !search.error && results.length === 0

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedInput(inputValue.trim()), 250)
    return () => window.clearTimeout(timer)
  }, [inputValue])

  useEffect(() => {
    if (!open) return

    if (isMobile) return

    const focusInput = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
    })

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.cancelAnimationFrame(focusInput)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isMobile, open])

  function selectLocation(location: ExploreLocationSearchResult) {
    writeRecentExploreLocation(location)
    setRecentLocations(readRecentExploreLocations())
    onSelect(location)
    setOpen(false)
  }

  function togglePicker() {
    setOpen(current => {
      if (!current) {
        setRecentLocations(readRecentExploreLocations())
      }
      return !current
    })
    setInputValue('')
    setDebouncedInput('')
    setCurrentLocationError(null)
  }

  function useCurrentLocation() {
    setCurrentLocationError(null)

    const failCurrentLocation = () => {
      setCurrentLocationError('Unable to resolve your location right now. Try searching instead.')
      setResolvingCurrentLocation(false)
    }

    const resolveHeaderLocation = () =>
      reverseLocation
        .current()
        .then(response => selectLocation(response.location))
        .catch(() => {
          failCurrentLocation()
        })
        .finally(() => setResolvingCurrentLocation(false))

    if (!navigator.geolocation) {
      setResolvingCurrentLocation(true)
      void resolveHeaderLocation()
      return
    }

    setResolvingCurrentLocation(true)
    navigator.geolocation.getCurrentPosition(
      position => {
        void reverseLocation
          .reverse(position.coords.latitude, position.coords.longitude)
          .then(response => selectLocation(response.location))
          .catch(() => {
            setResolvingCurrentLocation(true)
            void resolveHeaderLocation()
          })
          .finally(() => setResolvingCurrentLocation(false))
      },
      () => {
        setResolvingCurrentLocation(true)
        void resolveHeaderLocation()
      },
      {
        enableHighAccuracy: false,
        maximumAge: 10 * 60 * 1000,
        timeout: 10_000,
      }
    )
  }

  return (
    <div ref={containerRef} className={cn('relative min-w-0', open && !isMobile && 'z-50')}>
      <button
        type="button"
        onClick={togglePicker}
        aria-expanded={open}
        className={cn(
          'hover:bg-muted focus-visible:ring-ring inline-flex max-w-full cursor-pointer touch-manipulation items-center gap-1 rounded-md px-1 text-left font-semibold tracking-tight focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
          size === 'compact' ? 'text-lg' : 'text-2xl md:text-3xl'
        )}
      >
        <span className="min-w-0 truncate">{label}</span>
        <ChevronDown className="h-5 w-5 shrink-0" aria-hidden="true" />
      </button>

      {isMobile ? (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="text-foreground bg-background z-50 flex h-[80dvh] max-h-[90dvh] flex-col overflow-hidden rounded-t-3xl! border-x-0 border-t p-0 text-base leading-relaxed outline-none">
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <DrawerTitle className="text-foreground text-lg font-semibold">Where</DrawerTitle>
              <DrawerClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  aria-label="Close location picker"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </DrawerClose>
            </div>
            <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">
              <LocationPickerPanel
                inputRef={inputRef}
                inputValue={inputValue}
                setInputValue={setInputValue}
                setDebouncedInput={setDebouncedInput}
                hasInput={hasInput}
                searchLoading={search.isLoading}
                searchError={Boolean(search.error)}
                showEmpty={showEmpty}
                results={results}
                recentLocations={recentLocations}
                resolvingCurrentLocation={resolvingCurrentLocation}
                currentLocationError={currentLocationError}
                onUseCurrentLocation={useCurrentLocation}
                onSelect={selectLocation}
                scrollClassName="mt-3 min-h-0 flex-1"
              />
            </div>
          </DrawerContent>
        </Drawer>
      ) : open ? (
        <div className="bg-popover absolute top-full left-0 z-50 mt-2 max-h-[min(72vh,560px)] w-[min(92vw,448px)] overflow-hidden rounded-lg border p-4 shadow-2xl sm:p-5">
          <LocationPickerPanel
            inputRef={inputRef}
            inputValue={inputValue}
            setInputValue={setInputValue}
            setDebouncedInput={setDebouncedInput}
            hasInput={hasInput}
            searchLoading={search.isLoading}
            searchError={Boolean(search.error)}
            showEmpty={showEmpty}
            results={results}
            recentLocations={recentLocations}
            resolvingCurrentLocation={resolvingCurrentLocation}
            currentLocationError={currentLocationError}
            onUseCurrentLocation={useCurrentLocation}
            onSelect={selectLocation}
            scrollClassName="mt-3 max-h-[calc(min(72vh,560px)-92px)]"
          />
        </div>
      ) : null}
    </div>
  )
}

const LocationPickerPanel = ({
  inputValue,
  setInputValue,
  setDebouncedInput,
  hasInput,
  searchLoading,
  searchError,
  showEmpty,
  results,
  recentLocations,
  resolvingCurrentLocation,
  currentLocationError,
  onUseCurrentLocation,
  onSelect,
  scrollClassName,
  inputRef,
}: {
  inputValue: string
  setInputValue: (value: string) => void
  setDebouncedInput: (value: string) => void
  hasInput: boolean
  searchLoading: boolean
  searchError: boolean
  showEmpty: boolean
  results: ExploreLocationSearchResult[]
  recentLocations: ExploreLocationSearchResult[]
  resolvingCurrentLocation: boolean
  currentLocationError: string | null
  onUseCurrentLocation: () => void
  onSelect: (location: ExploreLocationSearchResult) => void
  scrollClassName: string
  inputRef: RefObject<HTMLInputElement | null>
}) => {
  return (
    <div className="flex min-h-0 flex-col">
      <div className="focus-within:ring-ring flex h-11 items-center gap-2 rounded-full border px-3 focus-within:ring-2">
        <Search className="text-muted-foreground h-4 w-4 shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          value={inputValue}
          onChange={event => setInputValue(event.target.value)}
          placeholder="Choose a location…"
          name="explore-location"
          autoComplete="off"
          className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
          aria-label="Choose a Location"
        />
        {inputValue ? (
          <button
            type="button"
            onClick={() => {
              setInputValue('')
              setDebouncedInput('')
            }}
            className="bg-muted text-muted-foreground hover:text-foreground focus-visible:ring-ring flex h-7 w-7 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
            aria-label="Clear Location Search"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <ScrollArea className={scrollClassName} viewportClassName="overscroll-contain">
        {!hasInput ? (
          <LocationPickerStart
            recentLocations={recentLocations}
            resolvingCurrentLocation={resolvingCurrentLocation}
            currentLocationError={currentLocationError}
            onUseCurrentLocation={onUseCurrentLocation}
            onSelect={onSelect}
          />
        ) : searchLoading ? (
          <LocationSearchSkeleton />
        ) : searchError ? (
          <p className="text-muted-foreground px-2 py-4 text-sm" aria-live="polite">
            Location search is unavailable right now.
          </p>
        ) : showEmpty ? (
          <p className="text-muted-foreground px-2 py-4 text-sm" aria-live="polite">
            No cities or regions found.
          </p>
        ) : (
          <div className="space-y-1">
            {results.map(location => (
              <LocationSuggestionButton key={location.id} location={location} onSelect={onSelect} />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}

function LocationPickerStart({
  recentLocations,
  resolvingCurrentLocation,
  currentLocationError,
  onUseCurrentLocation,
  onSelect,
}: {
  recentLocations: ExploreLocationSearchResult[]
  resolvingCurrentLocation: boolean
  currentLocationError: string | null
  onUseCurrentLocation: () => void
  onSelect: (location: ExploreLocationSearchResult) => void
}) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onUseCurrentLocation}
        disabled={resolvingCurrentLocation}
        className="hover:bg-muted focus-visible:ring-ring flex min-h-12 w-full touch-manipulation items-center gap-3 rounded-md p-2 text-left focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        <div className="bg-muted flex h-12 w-12 shrink-0 items-center justify-center rounded-md">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="text-sm font-semibold">
          {resolvingCurrentLocation ? 'Finding Your Location…' : 'Use Current Location'}
        </span>
      </button>
      {currentLocationError ? (
        <p className="text-muted-foreground px-2 text-xs" aria-live="polite">
          {currentLocationError}
        </p>
      ) : null}
      {recentLocations.length ? (
        <div className="space-y-1">
          <p className="text-muted-foreground px-2 text-sm">Recent Locations</p>
          {recentLocations.map(location => (
            <LocationSuggestionButton key={location.id} location={location} onSelect={onSelect} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function LocationSuggestionButton({
  location,
  onSelect,
}: {
  location: ExploreLocationSearchResult
  onSelect: (location: ExploreLocationSearchResult) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(location)}
      className="hover:bg-muted focus-visible:ring-ring flex min-h-14 w-full touch-manipulation items-center gap-3 rounded-md p-2 text-left focus-visible:ring-2 focus-visible:outline-none"
    >
      <LocationSuggestionMedia location={location} />
      <LocationSuggestionText location={location} />
    </button>
  )
}

function LocationSuggestionText({ location }: { location: ExploreLocationSearchResult }) {
  const secondary = location.displayName.replace(`${location.name}, `, '')

  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold">{location.name}</p>
      {secondary && secondary !== location.name ? (
        <p className="text-muted-foreground truncate text-sm">{secondary}</p>
      ) : null}
    </div>
  )
}

function LocationSuggestionMedia({ location }: { location: ExploreLocationSearchResult }) {
  if (location.image?.url) {
    return (
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md">
        <Image
          src={location.image.url}
          alt={location.image.alt || location.displayName}
          fill
          sizes="56px"
          quality={50}
          className="object-cover"
          loading="lazy"
        />
      </span>
    )
  }

  return (
    <div className="bg-muted text-muted-foreground flex h-14 w-14 shrink-0 items-center justify-center rounded-md">
      <MapPin className="h-5 w-5" aria-hidden="true" />
    </div>
  )
}

function LocationSearchSkeleton() {
  return (
    <div className="space-y-2" aria-live="polite" aria-label="Loading Locations">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-3 rounded-md p-2">
          <div className="bg-muted h-14 w-14 animate-pulse rounded-md" />
          <div className="bg-muted h-4 w-40 max-w-[60%] animate-pulse rounded" />
        </div>
      ))}
    </div>
  )
}
