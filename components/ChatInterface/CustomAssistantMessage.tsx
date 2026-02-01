'use client'

import { Message } from '../../types/chat'
import { DialogButton } from '../DialogButton/DialogButton'

export const CustomAssistantMessage = (msg: Message) => {
  if (!msg.content.component) return null
  switch (msg.content.component) {
    case '60ca7d1876f175e9e61c55003b551cb8':
    case 'hotel_search_results':
    case 'dialogButton':
      return <DialogButton id={msg.id} data={msg.content} metadata={msg.content} />
    default:
      return null
  }
}
