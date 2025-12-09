'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Mic, Pause } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

interface AutocompleteSuggestionsProps {
  suggestions: string[];
  sending: boolean;
  text: string;
  recordingState: 'idle' | 'recording' | 'processing';
  recordingError?: string | null;
  onSuggestionClick: (suggestion: string) => void;
  onSend: () => void;
  onPause: () => void;
  onVoiceClick: () => void;
}

export const AutocompleteSuggestions: React.FC<AutocompleteSuggestionsProps> = ({
  suggestions,
  sending,
  text,
  recordingState,
  recordingError,
  onSuggestionClick,
  onSend,
  onPause,
  onVoiceClick,
}) => {
  const t = useTranslations();

  return (
    <motion.div key="autocomplete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
      <div className="flex items-end mr-3 pb-2 md:ml-4 min-h-14 bg-transparent">
        {/* Suggestions */}
        {suggestions.length > 0 && !sending && (
          <div className="flex flex-row flex-nowrap sm:flex-wrap gap-1 flex-1 overflow-x-auto sm:overflow-x-visible overflow-y-hidden scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none] px-3 sm:px-0">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => onSuggestionClick(suggestion)}
                className="inline-flex items-center justify-center h-8 px-4 rounded-3xl text-sm font-medium bg-background text-muted-foreground border border-border cursor-pointer transition-all duration-200 hover:bg-accent hover:text-accent-foreground flex-shrink-0 sm:flex-shrink snap-start sm:snap-align-none overflow-hidden text-ellipsis whitespace-nowrap"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Spacer when no suggestions */}
        {(suggestions.length === 0 || sending) && <div className="flex-1 h-8" />}

        {/* Voice/Send Button */}
        <div className="flex items-center bg-transparent flex">
          <AnimatePresence mode="wait">
            {!text.trim() && !sending ? (
              <motion.div
                key="voice"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={onVoiceClick}
                      disabled={recordingState === 'processing'}
                      className="p-2.25 cursor-pointer rounded-full text-muted-foreground transition-colors duration-200 hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={t('messageInput.startVoiceRecording')}
                    >
                      <Mic className="w-5 h-5" />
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
                transition={{ duration: 0.15 }}
                className="bg-transparent"
              >
                <button
                  onClick={sending ? onPause : onSend}
                  disabled={!sending && !text.trim()}
                  className="p-2.25 cursor-pointer rounded-full bg-primary text-primary-foreground transition-all duration-200 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label={sending ? t('messageInput.pauseStream') : t('messageInput.sendMessage')}
                >
                  {sending ? <Pause className="w-5 h-5" /> : <ArrowUp className="w-5 h-5" />}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
