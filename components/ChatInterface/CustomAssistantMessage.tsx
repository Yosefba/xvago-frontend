'use client'

import { Message } from '../../types/chat'
import { DialogButton } from '../DialogButton/DialogButton'

export const CustomAssistantMessage = (msg: Message) => {
  const content = msg.content
  // Handle nested SearchResultChatDto structure
  if (
    content?.metadata?.component === 'hotel_search_results' ||
    content?.metadata?.component === '60ca7d1876f175e9e61c55003b551cb8'
  ) {
    return <DialogButton id={msg.id} data={content.data} metadata={content.metadata} />
  }

  // Handle legacy flat structure
  if (!content?.component) return null
  switch (content.component) {
    case '60ca7d1876f175e9e61c55003b551cb8':
    case 'hotel_search_results':
    case 'dialogButton':
      return <DialogButton id={msg.id} data={content} metadata={content} />
    default:
      return null
  }
}
