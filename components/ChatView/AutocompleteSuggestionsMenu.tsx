'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { MESSAGE_INPUT_CONFIG } from '../../lib/animations/messageInput'

interface AutocompleteSuggestionsMenuProps {
  suggestions: string[]
  open: boolean
  onSuggestionClick: (suggestion: string) => void
}

export function AutocompleteSuggestionsMenu({
  suggestions,
  open,
  onSuggestionClick,
}: AutocompleteSuggestionsMenuProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="autocomplete-suggestions-menu"
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.98 }}
          transition={MESSAGE_INPUT_CONFIG.SUGGESTION}
          className="bg-popover text-popover-foreground absolute inset-x-3 bottom-full z-30 mb-2 max-h-60 origin-bottom overflow-x-hidden overflow-y-auto rounded-xl border p-1 shadow-md sm:inset-x-4"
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
