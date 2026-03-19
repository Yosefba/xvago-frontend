'use client'

import { useChatThread } from '@/contexts/ChatThreadContext'
import { ChatComposerController } from '@/components/ChatView/composer/ChatComposerController'
import {
  CHAT_COMPOSER_MOBILE_SPACER_HEIGHT,
  CHAT_COMPOSER_SAFE_AREA_PADDING,
  CHAT_CONTENT_MAX_WIDTH_CLASS,
  CHAT_LAYOUT_GUTTER_CLASS,
} from '@/components/ChatView/composer/constants'
import { cn } from '@/lib/utils'

interface ChatLayoutFrameProps {
  children: React.ReactNode
}

export function ChatLayoutFrame({ children }: ChatLayoutFrameProps) {
  const { messages, loadingHistory, historyError } = useChatThread()
  const isEmpty = !loadingHistory && !historyError && messages.length === 0

  return (
    <div
      className={cn(
        'relative flex min-h-full flex-col',
        isEmpty && 'md:grid md:grid-rows-[auto_minmax(0,1fr)]'
      )}
    >
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col',
          CHAT_LAYOUT_GUTTER_CLASS,
          isEmpty && 'md:row-start-1 md:row-end-2 md:flex-none'
        )}
      >
        {children}
        <div
          className="pointer-events-none md:hidden"
          aria-hidden="true"
          style={{ height: CHAT_COMPOSER_MOBILE_SPACER_HEIGHT }}
        />
      </div>

      <div
        className={cn(
          'pointer-events-none fixed inset-x-0 bottom-0 z-20 md:w-full',
          isEmpty
            ? 'md:relative md:inset-auto md:row-start-2 md:row-end-3 md:grid md:min-h-0 md:place-items-center'
            : 'md:sticky md:bottom-0 md:z-10'
        )}
      >
        <div
          className={cn(
            'relative min-w-0 w-full',
            CHAT_LAYOUT_GUTTER_CLASS,
            isEmpty
              ? 'bg-background pb-[calc(env(safe-area-inset-bottom,0px)+16px)] md:bg-transparent md:py-0 md:pb-0'
              : 'pt-10 md:pt-8'
          )}
        >
          <div
            className={cn('relative mx-auto w-full', CHAT_CONTENT_MAX_WIDTH_CLASS)}
            style={isEmpty ? undefined : { paddingBottom: CHAT_COMPOSER_SAFE_AREA_PADDING }}
          >
            {!isEmpty ? (
              <div className="from-background via-background/80 pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t to-transparent" />
            ) : null}

            <div className="pointer-events-auto relative z-10">
              <ChatComposerController />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
