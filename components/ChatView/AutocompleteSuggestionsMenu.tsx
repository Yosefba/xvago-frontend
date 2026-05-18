'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { MESSAGE_INPUT_CONFIG } from '../../lib/animations/messageInput'

export type SuggestionMenuSide = 'top' | 'bottom'

interface AutocompleteSuggestionsMenuProps {
  suggestions: string[]
  open: boolean
  side: SuggestionMenuSide
  onSuggestionClick: (suggestion: string) => void
}

export function AutocompleteSuggestionsMenu({
  suggestions,
  open,
  side,
  onSuggestionClick,
}: AutocompleteSuggestionsMenuProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="autocomplete-suggestions-menu"
          initial={{ opacity: 0, y: side === 'top' ? 6 : -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: side === 'top' ? 6 : -6, scale: 0.98 }}
          transition={MESSAGE_INPUT_CONFIG.SUGGESTION}
          className={cn(
            'bg-popover text-popover-foreground absolute inset-x-3 z-30 max-h-60 overflow-x-hidden overflow-y-auto rounded-xl border p-1 shadow-md sm:inset-x-4',
            side === 'top' ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top'
          )}
          role="listbox"
        >
          {suggestions.map((suggestion, index) => (
            <button
              type="button"
              key={`${suggestion}-${index}`}
              onMouseDown={event => event.preventDefault()}
              onClick={() => onSuggestionClick(suggestion)}
              className="focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground text-muted-foreground flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-start text-sm leading-5 outline-none transition-colors"
              role="option"
              aria-selected={false}
            >
              <span className="line-clamp-2">{suggestion}</span>
            </button>
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
