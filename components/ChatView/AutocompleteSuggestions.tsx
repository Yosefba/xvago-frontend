'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUp, Mic, Pause } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { MESSAGE_INPUT_CONFIG } from '../../lib/animations/messageInput'

interface AutocompleteSuggestionsProps {
  suggestions: string[]
  sending: boolean
  canCancelRun: boolean
  text: string
  recordingState: 'idle' | 'recording' | 'processing'
  recordingError?: string | null
  onSuggestionClick: (suggestion: string) => void
  onSend: () => void
  onCancelRun: () => void
  onVoiceClick: () => void
}

export const AutocompleteSuggestions: React.FC<AutocompleteSuggestionsProps> = ({
  suggestions,
  sending,
  canCancelRun,
  text,
  recordingState,
  recordingError,
  onSuggestionClick,
  onSend,
  onCancelRun,
  onVoiceClick,
}) => {
  const t = useTranslations()

  return (
    <motion.div
      key="autocomplete"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={MESSAGE_INPUT_CONFIG.CONTENT}
      className="w-full"
    >
      <div className="flex min-h-14 items-end px-3 pb-2 sm:px-4">
        {/* Suggestions */}
        {suggestions.length > 0 && !sending && (
          <div className="flex flex-1 flex-row flex-nowrap gap-1 overflow-x-auto overflow-y-hidden scroll-smooth px-3 [-ms-overflow-style:none] [-webkit-overflow-scrolling:touch] [scrollbar-width:none] sm:flex-wrap sm:overflow-x-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {suggestions.map((suggestion, index) => (
              <button
                type="button"
                key={index}
                onClick={() => onSuggestionClick(suggestion)}
                className="bg-background text-muted-foreground border-border hover:bg-accent hover:text-accent-foreground inline-flex h-8 flex-shrink-0 cursor-pointer snap-start items-center justify-center overflow-hidden rounded-3xl border px-4 text-sm font-medium text-ellipsis whitespace-nowrap transition-all duration-200 sm:flex-shrink sm:snap-align-none"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Spacer when no suggestions */}
        {(suggestions.length === 0 || sending) && <div className="h-8 flex-1" />}

        {/* Voice/Send Button */}
        <div className="flex items-center bg-transparent">
          <AnimatePresence mode="wait">
            {!text.trim() && !sending ? (
              <motion.div
                key="voice"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: MESSAGE_INPUT_CONFIG.BUTTON.duration }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={onVoiceClick}
                      disabled={recordingState === 'processing'}
                      className="text-muted-foreground hover:bg-accent cursor-pointer rounded-full p-2 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label={t('messageInput.startVoiceRecording')}
                    >
                      <Mic className="h-5 w-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{recordingError || t('messageInput.sendVoiceMessage')}</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>
            ) : (
              <motion.div
                key="send"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: MESSAGE_INPUT_CONFIG.BUTTON.duration }}
              >
                <button
                  type="button"
                  onClick={sending ? onCancelRun : onSend}
                  disabled={sending ? !canCancelRun : !text.trim()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer rounded-full p-2 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={
                    sending ? t('messageInput.cancelRun') : t('messageInput.sendMessage')
                  }
                >
                  {sending ? <Pause className="h-5 w-5" /> : <ArrowUp className="h-5 w-5" />}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
