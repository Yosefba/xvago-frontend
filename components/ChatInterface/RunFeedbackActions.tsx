'use client'

import { useEffect, useState } from 'react'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { CenteredSnackbar } from '@/components/ui/centered-snackbar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useIsMobile } from '@/hooks/use-mobile'
import { chatApi } from '@/lib/api/chat'
import { cn } from '@/lib/utils'
import { getOptimisticFeedback, getSingleArtifactId } from '@/lib/chat/runFeedback'
import type { ChatRunFeedback, ChatRunFeedbackValue, RunTimelineItem } from '@/types/chat'

interface RunFeedbackActionsProps {
  runId: string
  items?: RunTimelineItem[]
  initialFeedback?: ChatRunFeedback | null
  alwaysVisible?: boolean
}

export function RunFeedbackActions({
  runId,
  items,
  initialFeedback,
  alwaysVisible = false,
}: RunFeedbackActionsProps) {
  const t = useTranslations('chat.messageList')
  const isMobile = useIsMobile()
  const [feedback, setFeedback] = useState<ChatRunFeedback | null>(initialFeedback ?? null)
  const [pending, setPending] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null)

  useEffect(() => {
    setFeedback(initialFeedback ?? null)
  }, [initialFeedback])

  const submit = async (value: ChatRunFeedbackValue) => {
    if (pending) return

    const previous = feedback
    const next = getOptimisticFeedback(previous, value, getSingleArtifactId(items))
    setFeedback(next)
    setPending(true)

    try {
      if (next) {
        setFeedback(await chatApi.setRunFeedback(runId, next.value, next.artifactId))
      } else {
        await chatApi.deleteRunFeedback(runId)
      }
    } catch {
      setFeedback(previous)
    } finally {
      setPending(false)
    }
  }

  const action = (value: ChatRunFeedbackValue, label: string, Icon: typeof ThumbsUp) => {
    const selected = feedback?.value === value
    return (
      <Tooltip open={isMobile ? false : undefined}>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={pending}
            aria-label={label}
            aria-pressed={selected}
            onClick={() => {
              if (isMobile) setSnackbarMessage(t('feedbackSubmitted'))
              void submit(value)
            }}
            className="text-muted-foreground hover:text-muted-foreground focus-visible:text-muted-foreground sm:hover:bg-accent size-7 rounded-full hover:bg-transparent disabled:opacity-100"
          >
            <Icon className={cn('h-4 w-4', selected && 'fill-current')} />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <div
      className={cn(
        'mt-1 flex items-center gap-0.5 px-3 opacity-100 transition-opacity',
        !alwaysVisible &&
          '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/assistant-message:opacity-100 [@media(hover:hover)]:group-hover/assistant-message:opacity-100'
      )}
    >
      {action('up', t('helpful'), ThumbsUp)}
      {action('down', t('notHelpful'), ThumbsDown)}
      {isMobile && (
        <CenteredSnackbar message={snackbarMessage} onClose={() => setSnackbarMessage(null)} />
      )}
    </div>
  )
}
