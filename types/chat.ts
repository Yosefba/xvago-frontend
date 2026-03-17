export interface Chat {
  id: string // chatId
  title: string // could be first message or a custom title
  createdAt: string // ISO string
  finishedAt: string | null
  lastActivityAt: string | null
  isResumable?: boolean
  hasIncompleteMessage?: boolean
  messages?: Message[]
  isPinned?: boolean // Whether the chat is pinned to the top
}

export interface customContent {
  metadata: {
    text: string
    component: string
    [key: string]: unknown
  }
  data: unknown
}

export interface MessageToolCall {
  [key: string]: unknown
}

export interface MessageContentObject {
  metadata?: {
    component?: string
    [key: string]: unknown
  }
  component?: string
  data?: unknown
  [key: string]: unknown
}

export enum MessageStatus {
  PENDING = 'PENDING', // Queued for generation
  STREAMING = 'STREAMING', // Currently generating
  COMPLETED = 'COMPLETED', // Finished successfully
  INCOMPLETE = 'INCOMPLETE', // Cancelled/interrupted
  ERROR = 'ERROR', // Failed
}

export interface Message {
  id: string
  chatId: string
  role: 'user' | 'assistant' | 'tool'
  content: string | MessageContentObject
  createdAt: string
  customContent?: customContent
  tool_calls?: MessageToolCall[]
  status: MessageStatus
  streamStatus?: {
    status: 'thinking' | 'searching' | 'analyzing' | 'processing'
    message?: string
  }
}
