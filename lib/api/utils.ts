import {
  RunTimelineItem,
  RunTimelineItemStatus,
  RunTimelineItemType,
} from '../../types/chat'

export interface RawSseEvent {
  id?: string
  event: string
  data: string
}

export interface RunStartedPayload {
  runId: string
  chatId: string
  mode: 'new' | 'resume'
  inputKind?: string
  assistantMessageId: string
}

export interface RunResumedPayload {
  runId: string
  chatId: string
  resumedFromMessageId?: string
  assistantMessageId: string
}

export interface InputTranscribedPayload {
  text: string
  messageId: string
  seq?: number
}

export interface RunItemCreatedPayload {
  runId: string
  item: RunTimelineItem
}

export interface RunItemDeltaPayload {
  runId: string
  itemId: string
  seq?: number
  type: RunTimelineItemType
  delta?: string
  content?: RunTimelineItem['content']
}

export interface RunItemCompletedPayload {
  runId: string
  item: RunTimelineItem
}

export interface MessageAssistantCheckpointPayload {
  runId: string
  messageId: string
  length: number
}

export interface RunCompletedPayload {
  runId: string
  chatId: string
  assistantMessageId: string
}

export interface RunCancelledPayload {
  runId: string
  chatId: string
  assistantMessageId: string
  resumable?: boolean
}

export interface RunFailedPayload {
  runId: string
  chatId: string
  message: string
}

export interface ChatTitleUpdatedPayload {
  runId: string
  chatId: string
  title: string
}

export type ChatRunSseEvent =
  | { type: 'run.started'; data: RunStartedPayload }
  | { type: 'run.resumed'; data: RunResumedPayload }
  | { type: 'input.transcribed'; data: InputTranscribedPayload }
  | { type: 'run.item.created'; data: RunItemCreatedPayload }
  | { type: 'run.item.delta'; data: RunItemDeltaPayload }
  | { type: 'run.item.completed'; data: RunItemCompletedPayload }
  | { type: 'message.assistant.checkpoint'; data: MessageAssistantCheckpointPayload }
  | { type: 'chat.title.updated'; data: ChatTitleUpdatedPayload }
  | { type: 'run.completed'; data: RunCompletedPayload }
  | { type: 'run.cancelled'; data: RunCancelledPayload }
  | { type: 'run.failed'; data: RunFailedPayload }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const readString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

const readNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

const readBoolean = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined

const readRunTimelineItemType = (value: unknown): RunTimelineItemType | undefined => {
  if (
    value === 'progress' ||
    value === 'assistant_text' ||
    value === 'artifact' ||
    value === 'error'
  ) {
    return value
  }

  return undefined
}

const readRunTimelineItemStatus = (value: unknown): RunTimelineItemStatus | string => {
  if (typeof value !== 'string' || value.length === 0) return 'streaming'
  return value
}

const readRunTimelineItemContent = (value: unknown): RunTimelineItem['content'] | undefined => {
  if (value === undefined || value === null) return undefined
  if (typeof value === 'string') return value
  if (isRecord(value)) return value
  return String(value)
}

const readRunTimelineItem = (value: unknown, fallbackRunId?: string): RunTimelineItem | null => {
  if (!isRecord(value)) return null

  const id = readString(value.id) ?? readString(value.itemId) ?? readString(value.item_id)
  const runId = readString(value.runId) ?? readString(value.run_id) ?? fallbackRunId
  const seq = readNumber(value.seq)
  const type = readRunTimelineItemType(value.type)
  if (!id || !runId || seq === undefined || !type) return null

  return {
    id,
    chatId: readString(value.chatId) ?? readString(value.chat_id),
    runId,
    seq,
    type,
    status: readRunTimelineItemStatus(value.status),
    phase: readString(value.phase),
    content: readRunTimelineItemContent(value.content),
    artifactId: readString(value.artifactId) ?? readString(value.artifact_id) ?? null,
    createdAt: readString(value.createdAt) ?? readString(value.created_at),
    updatedAt: readString(value.updatedAt) ?? readString(value.updated_at),
  }
}

/**
 * Parse a raw SSE chunk into complete named event frames.
 * Returns any leftover partial frame for the next chunk.
 */
export function parseSseChunk(
  chunk: string,
  leftover: string
): { events: RawSseEvent[]; leftover: string } {
  const input = leftover + chunk
  const frames = input.split(/\r?\n\r?\n/)
  const nextLeftover = frames.pop() ?? ''
  const events: RawSseEvent[] = []

  for (const frame of frames) {
    const lines = frame.split(/\r?\n/)
    let eventName: string | null = null
    let eventId: string | undefined
    const dataLines: string[] = []

    for (const line of lines) {
      if (!line || line.startsWith(':')) {
        continue
      }

      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim()
        continue
      }

      if (line.startsWith('id:')) {
        eventId = line.slice(3).trim()
        continue
      }

      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart())
      }
    }

    if (!eventName || dataLines.length === 0) {
      continue
    }

    events.push({
      id: eventId,
      event: eventName,
      data: dataLines.join('\n'),
    })
  }

  return { events, leftover: nextLeftover }
}

/**
 * Decode a named SSE frame from chat run streaming into a strict frontend event.
 */
export function decodeSseEvent(rawEvent: RawSseEvent): ChatRunSseEvent | null {
  let parsedData: unknown
  try {
    parsedData = JSON.parse(rawEvent.data)
  } catch {
    return null
  }

  if (!isRecord(parsedData)) {
    return null
  }

  switch (rawEvent.event) {
    case 'run.started': {
      const runId = readString(parsedData.runId)
      const chatId = readString(parsedData.chatId)
      const mode = parsedData.mode === 'resume' ? 'resume' : 'new'
      const assistantMessageId = readString(parsedData.assistantMessageId)
      if (!runId || !chatId || !assistantMessageId) return null
      return {
        type: 'run.started',
        data: {
          runId,
          chatId,
          mode,
          inputKind: readString(parsedData.inputKind),
          assistantMessageId,
        },
      }
    }
    case 'run.resumed': {
      const runId = readString(parsedData.runId)
      const chatId = readString(parsedData.chatId)
      const assistantMessageId = readString(parsedData.assistantMessageId)
      if (!runId || !chatId || !assistantMessageId) return null
      return {
        type: 'run.resumed',
        data: {
          runId,
          chatId,
          resumedFromMessageId: readString(parsedData.resumedFromMessageId),
          assistantMessageId,
        },
      }
    }
    case 'input.transcribed': {
      const text = readString(parsedData.text)
      const messageId = readString(parsedData.messageId)
      if (!text || !messageId) return null
      return {
        type: 'input.transcribed',
        data: {
          text,
          messageId,
          seq: readNumber(parsedData.seq),
        },
      }
    }
    case 'run.item.created': {
      const runId = readString(parsedData.runId)
      const item = readRunTimelineItem(parsedData.item, runId)
      if (!runId || !item) return null
      return {
        type: 'run.item.created',
        data: { runId, item },
      }
    }
    case 'run.item.delta': {
      const runId = readString(parsedData.runId)
      const itemId = readString(parsedData.itemId) ?? readString(parsedData.item_id)
      const type = readRunTimelineItemType(parsedData.type)
      if (!runId || !itemId || !type) return null
      return {
        type: 'run.item.delta',
        data: {
          runId,
          itemId,
          seq: readNumber(parsedData.seq),
          type,
          delta: readString(parsedData.delta),
          content: readRunTimelineItemContent(parsedData.content),
        },
      }
    }
    case 'run.item.completed': {
      const runId = readString(parsedData.runId)
      const item = readRunTimelineItem(parsedData.item, runId)
      if (!runId || !item) return null
      return {
        type: 'run.item.completed',
        data: { runId, item },
      }
    }
    case 'message.assistant.checkpoint': {
      const runId = readString(parsedData.runId)
      const messageId = readString(parsedData.messageId)
      const length = readNumber(parsedData.length)
      if (!runId || !messageId || length === undefined) return null
      return {
        type: 'message.assistant.checkpoint',
        data: { runId, messageId, length },
      }
    }
    case 'chat.title.updated': {
      const runId = readString(parsedData.runId)
      const chatId = readString(parsedData.chatId)
      const title = typeof parsedData.title === 'string' ? parsedData.title : undefined
      if (!runId || !chatId || title === undefined) return null
      return {
        type: 'chat.title.updated',
        data: { runId, chatId, title },
      }
    }
    case 'run.completed': {
      const runId = readString(parsedData.runId)
      const chatId = readString(parsedData.chatId)
      const assistantMessageId = readString(parsedData.assistantMessageId)
      if (!runId || !chatId || !assistantMessageId) return null
      return {
        type: 'run.completed',
        data: { runId, chatId, assistantMessageId },
      }
    }
    case 'run.cancelled': {
      const runId = readString(parsedData.runId)
      const chatId = readString(parsedData.chatId)
      const assistantMessageId = readString(parsedData.assistantMessageId)
      if (!runId || !chatId || !assistantMessageId) return null
      return {
        type: 'run.cancelled',
        data: {
          runId,
          chatId,
          assistantMessageId,
          resumable: readBoolean(parsedData.resumable),
        },
      }
    }
    case 'run.failed': {
      const runId = readString(parsedData.runId)
      const chatId = readString(parsedData.chatId)
      const message = readString(parsedData.message) ?? 'Run failed'
      if (!runId || !chatId) return null
      return {
        type: 'run.failed',
        data: { runId, chatId, message },
      }
    }
    default:
      return null
  }
}
