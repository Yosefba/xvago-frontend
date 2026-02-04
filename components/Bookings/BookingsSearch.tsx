'use client'

// components/Bookings/BookingsSearch.tsx
import { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface BookingsSearchProps {
  onSearch: (query: string) => void
  initialValue?: string
}

function useDebounce(value: string, delay: number): string {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}

export function BookingsSearch({
  onSearch,
  defaultValue = '',
}: {
  onSearch: (q: string) => void
  defaultValue?: string
}) {
  const t = useTranslations('bookings.search')
  const [query, setQuery] = useState(defaultValue)
  const [isFocused, setIsFocused] = useState(false)
  const debouncedQuery = useDebounce(query, 400)

  // Only fire onSearch when debounced query actually changes from default or subsequent updates
  useEffect(() => {
    // Prevent unnecessary updates if query matches default (e.g. initial load)
    if (debouncedQuery === defaultValue) return

    onSearch(debouncedQuery)
  }, [debouncedQuery, onSearch, defaultValue])

  const handleClear = () => {
    setQuery('')
  }

  return (
    <div className="text-foreground w-full text-base leading-relaxed">
      <div className="relative">
        <span
          className={[
            'text-muted-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 transition-colors',
            isFocused ? 'text-primary' : '',
          ].join(' ')}
        >
          <Search className="h-4 w-4" />
        </span>

        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={t('placeholder')}
          className="peer border-input bg-background text-foreground focus-visible:ring-ring focus-visible:ring-offset-background w-full rounded-xl border px-11 py-3 text-sm shadow-sm transition focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        />

        <AnimatePresence>
          {query && (
            <motion.div
              className="absolute inset-y-0 right-0 flex items-center pr-2"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
            >
              <button
                type="button"
                onClick={handleClear}
                aria-label={t('clear')}
                className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-8 w-8 items-center justify-center rounded-lg transition"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
