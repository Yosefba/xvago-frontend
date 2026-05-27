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
      <div className="flex min-h-14 items-end px-3 pb-2 sm:px-4">
        <div className="h-8 flex-1" />

        {/* Voice/Send Button */}
        <div className="flex items-center bg-transparent">
          {showVoiceButton ? (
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
          ) : (
            <button
              type="button"
              onClick={sending ? onCancelRun : onSend}
              disabled={sending ? !canCancelRun : !text.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer rounded-full p-2 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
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
