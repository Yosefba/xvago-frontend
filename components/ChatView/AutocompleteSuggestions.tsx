'use client'

import { ArrowUp, Mic, Pause } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

interface AutocompleteSuggestionsProps {
  sending: boolean
  canCancelRun: boolean
  text: string
  recordingState: 'idle' | 'recording' | 'processing'
  recordingError?: string | null
  onSend: () => void
  onCancelRun: () => void
  onVoiceClick: () => void
}

export const AutocompleteSuggestions: React.FC<AutocompleteSuggestionsProps> = ({
  sending,
  canCancelRun,
  text,
  recordingState,
  recordingError,
  onSend,
  onCancelRun,
  onVoiceClick,
}) => {
  const t = useTranslations()
  const showVoiceButton = !text.trim() && !sending

  return (
    <div className="w-full">
      <div className="flex min-h-12 items-center px-3 pb-2 sm:px-3.5">
        <div className="flex-1" />

        {/* Voice/Send Button */}
        <div className="flex items-center bg-transparent">
          {showVoiceButton ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onVoiceClick}
                  disabled={recordingState === 'processing'}
                  className="text-muted-foreground hover:bg-foreground/8 hover:text-foreground flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={t('messageInput.startVoiceRecording')}
                >
                  <Mic className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{recordingError || t('messageInput.sendVoiceMessage')}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={sending ? onCancelRun : onSend}
              disabled={sending ? !canCancelRun : !text.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 flex size-9 cursor-pointer items-center justify-center rounded-full shadow-sm transition-[background-color,opacity,transform] duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
              aria-label={sending ? t('messageInput.cancelRun') : t('messageInput.sendMessage')}
            >
              {sending ? <Pause className="h-5 w-5" /> : <ArrowUp className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
