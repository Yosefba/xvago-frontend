'use client'

import { useChatThread } from '@/contexts/ChatThreadContext'
import { useTranslations } from 'next-intl'
import { CompanionLayout } from '@/components/Layout/CompanionLayout'
import { ChatComposerController } from '@/components/ChatView/composer/ChatComposerController'
import {
  CHAT_COMPOSER_OVERLAY_SPACE,
  CHAT_COMPOSER_SAFE_AREA_PADDING,
  CHAT_CONTENT_MAX_WIDTH_CLASS,
  CHAT_LAYOUT_GUTTER_CLASS,
} from '@/components/ChatView/composer/constants'
import { cn } from '@/lib/utils'

interface ChatLayoutFrameProps {
  children: React.ReactNode
  companion?: React.ReactNode
}

export function ChatLayoutFrame({ children, companion }: ChatLayoutFrameProps) {
  const tWelcome = useTranslations('chat.welcome')
  const { messages, loadingHistory, historyError } = useChatThread()
  const isEmpty = !loadingHistory && !historyError && messages.length === 0

  return (
    <CompanionLayout
      companion={companion}
      companionLabel={tWelcome('exploreButton')}
      mainClassName="overflow-hidden"
    >
      <div className="relative flex min-h-[calc(100dvh-var(--header-height))] flex-1 flex-col md:min-h-0 md:overflow-hidden">
        {isEmpty ? (
          <div
            className={cn(
              'flex min-h-0 flex-1 items-center justify-center',
              CHAT_LAYOUT_GUTTER_CLASS
            )}
          >
            <div
              className={cn(
                'relative mx-auto flex w-full flex-col items-center justify-center py-8 md:py-12',
                CHAT_CONTENT_MAX_WIDTH_CLASS
              )}
            >
              <div className="absolute bottom-full mb-1 w-full shrink-0">{children}</div>
              <div className="w-full shrink-0 px-3">
                <ChatComposerController />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div
              data-chat-thread-scroll-root
              className="scrollbar-stable-gutter scrollbar-subtle min-h-0 flex-1 overflow-visible md:overflow-x-hidden md:overflow-y-auto md:overscroll-contain md:[-webkit-overflow-scrolling:touch]"
            >
              <div
                className={cn(
                  'mx-auto w-full',
                  CHAT_CONTENT_MAX_WIDTH_CLASS,
                  CHAT_LAYOUT_GUTTER_CLASS
                )}
                style={{ paddingBottom: CHAT_COMPOSER_OVERLAY_SPACE }}
              >
                {children}
              </div>
            </div>

            <div
              className={cn(
                'pointer-events-none fixed inset-x-0 bottom-0 z-20 md:absolute',
                CHAT_LAYOUT_GUTTER_CLASS
              )}
            >
              <div
                className={cn(
                  'pointer-events-auto relative mx-auto w-full',
                  CHAT_CONTENT_MAX_WIDTH_CLASS
                )}
                style={{ paddingBottom: CHAT_COMPOSER_SAFE_AREA_PADDING }}
              >
                <div className="from-background via-background/96 pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t to-transparent" />
                <ChatComposerController />
              </div>
            </div>
          </>
        )}
      </div>
    </CompanionLayout>
  )
}
