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

export type RunTimelineItemType = 'progress' | 'assistant_text' | 'artifact' | 'error'
export type RunTimelineItemStatus = 'pending' | 'streaming' | 'completed' | 'failed'

export interface RunTimelineItem {
  id: string
  chatId?: string
  runId: string
  seq: number
  type: RunTimelineItemType
  status: RunTimelineItemStatus | string
  phase?: string
  content?: string | MessageContentObject
  artifactId?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface RunProgressItem {
  kind?: string
  id?: string
  label?: string
  hotelId?: string
  artifactId?: string
  supplierCode?: string
  supplierHotelId?: string
  availabilityStatus?: string
  minRate?: {
    amount: number
    currency: string
  }
  mainImageUrl?: string
}

export interface RunProgressMetrics {
  candidateCount?: number
  consideredCount?: number
  totalCandidateCount?: number
  availableQuoteCount?: number
  noRateCount?: number
  [key: string]: number | undefined
}

export type RunProgressStatus = 'started' | 'updated' | 'completed' | 'failed'

export interface RunProgressEntry {
  runId: string
  seq: number
  phase?: string
  message?: string
  status?: RunProgressStatus
  createdAt?: string
  items?: RunProgressItem[]
  metrics?: RunProgressMetrics
}

export interface MessageRunProgress {
  runId: string
  startedAt: string
  updatedAt: string
  entries: RunProgressEntry[]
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
  runId?: string
  runStatus?: string
  items?: RunTimelineItem[]
  runProgress?: MessageRunProgress
  feedback?: ChatRunFeedback | null
}

export type ChatRunFeedbackValue = 'up' | 'down'

export interface ChatRunFeedback {
  value: ChatRunFeedbackValue
  artifactId: string | null
}
