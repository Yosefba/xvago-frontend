'use client'

import { memo } from 'react'
import dynamic from 'next/dynamic'
import { useChatThread } from '../../contexts/ChatThreadContext'
import { useChatList } from '../../contexts/ChatListContext'
import MessageList from '../ChatInterface/MessageList'
import { HotelsDialogHost } from '../DialogButton/HotelsDialogHost'
import { useChatHistory } from '../../hooks/useChatHistory'
import { Button } from '../ui/button'
import { ChatShortlistWorkspace } from '../ChatInterface/ChatShortlistWorkspace'

const WelcomeMessage = dynamic(() =>
  import('./WelcomeMessage').then(mod => ({ default: mod.WelcomeMessage }))
)

export const ChatView = memo(() => {
  const { messages } = useChatThread()
  const { chatId } = useChatList()
  const { loadingHistory, historyError, retry } = useChatHistory()
  const isEmpty = !loadingHistory && !historyError && messages.length === 0

  return (
    <div className={isEmpty ? 'relative w-full shrink-0' : 'relative flex min-h-0 flex-1 flex-col'}>
      {isEmpty ? (
        <WelcomeMessage />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <ChatShortlistWorkspace />
          <MessageList messages={messages} loading={loadingHistory} chatId={chatId} />
          {historyError ? (
            <div className="mt-3 flex flex-col items-center gap-2 text-center">
              <div className="text-destructive text-sm">{historyError}</div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={retry}
                disabled={loadingHistory}
              >
                Retry
              </Button>
            </div>
          ) : null}
        </div>
      )}
      <HotelsDialogHost />
    </div>
  )
})

ChatView.displayName = 'ChatView'
