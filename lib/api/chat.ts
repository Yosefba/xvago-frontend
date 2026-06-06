import {
  Chat,
  Message,
  MessageRunProgress,
  MessageStatus,
  RunProgressEntry,
  RunProgressItem,
  RunProgressMetrics,
  RunProgressStatus,
  RunTimelineItem,
  RunTimelineItemStatus,
  RunTimelineItemType,
  ChatRunFeedback,
  ChatRunFeedbackValue,
} from '../../types/chat'
import { applySharedRequestHeaders, HttpError, http } from './client'
import { ChatRunSseEvent, decodeSseEvent, parseSseChunk } from './utils'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const readString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  return value.length > 0 ? value : undefined
}

const readBoolean = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined

const readNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

const readProgressStatus = (value: unknown): RunProgressStatus | undefined => {
  if (value === 'started' || value === 'updated' || value === 'completed' || value === 'failed') {
    return value
  }

  return undefined
}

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
  if (typeof value !== 'string' || value.length === 0) return 'completed'
  return value
}

const createFallbackId = (prefix: string, index = 0) =>
  `${prefix}-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`

const normalizeRole = (value: unknown): Message['role'] => {
  if (typeof value !== 'string') return 'assistant'

  const normalized = value.toLowerCase()
  if (normalized === 'user' || normalized === 'assistant' || normalized === 'tool') {
    return normalized
  }

  return 'assistant'
}

export const normalizeMessageStatus = (value: unknown): MessageStatus => {
  if (typeof value !== 'string') return MessageStatus.COMPLETED

  switch (value.toUpperCase()) {
    case MessageStatus.PENDING:
      return MessageStatus.PENDING
    case MessageStatus.STREAMING:
      return MessageStatus.STREAMING
    case MessageStatus.INCOMPLETE:
      return MessageStatus.INCOMPLETE
    case MessageStatus.ERROR:
      return MessageStatus.ERROR
    default:
      return MessageStatus.COMPLETED
  }
}

const normalizeContent = (value: unknown): Message['content'] => {
  if (typeof value === 'string') return value
  if (isRecord(value)) return value
  if (value === null || value === undefined) return ''
  return String(value)
}

const HISTORY_MESSAGE_FIELDS = new Set([
  'id',
  'messageId',
  'message_id',
  'chatId',
  'chat_id',
  'role',
  'createdAt',
  'created_at',
  'status',
  'customContent',
  'custom_content',
  'tool_calls',
  'toolCalls',
  'streamStatus',
  'stream_status',
  'runId',
  'run_id',
  'progress',
  'runProgress',
  'run_progress',
  'runStatus',
  'run_status',
  'items',
  'content',
  'data',
])

const normalizeProgressItems = (value: unknown): RunProgressItem[] | undefined => {
  if (!Array.isArray(value)) return undefined

  const items = value
    .filter(isRecord)
    .map(item => {
      const rate = isRecord(item.minRate) ? item.minRate : null
      const amount = readNumber(rate?.amount)
      const currency = readString(rate?.currency)

      return {
        kind: readString(item.kind),
        id: readString(item.id),
        label: readString(item.label),
        hotelId: readString(item.hotelId),
        artifactId: readString(item.artifactId),
        supplierCode: readString(item.supplierCode),
        supplierHotelId: readString(item.supplierHotelId),
        availabilityStatus: readString(item.availabilityStatus),
        minRate: amount !== undefined && currency ? { amount, currency } : undefined,
        mainImageUrl: readString(item.mainImageUrl),
      }
    })
    .filter(item => item.label || item.id || item.hotelId || item.supplierHotelId)

  return items.length > 0 ? items : undefined
}

const normalizeProgressMetrics = (value: unknown): RunProgressMetrics | undefined => {
  if (!isRecord(value)) return undefined

  const metrics = Object.fromEntries(
    Object.entries(value).flatMap(([key, metricValue]) => {
      const numberValue = readNumber(metricValue)
      return numberValue === undefined ? [] : [[key, numberValue]]
    })
  ) as RunProgressMetrics

  return Object.keys(metrics).length > 0 ? metrics : undefined
}

const normalizeProgressEntry = (
  value: unknown,
  fallbackRunId?: string
): RunProgressEntry | null => {
  if (!isRecord(value)) return null

  const runId = readString(value.runId) ?? readString(value.run_id) ?? fallbackRunId
  const seq = readNumber(value.seq)
  if (!runId || seq === undefined) return null

  return {
    runId,
    seq,
    phase: readString(value.phase),
    message: readString(value.message),
    status: readProgressStatus(value.status),
    createdAt: readString(value.createdAt) ?? readString(value.created_at),
    items: normalizeProgressItems(value.items),
    metrics: normalizeProgressMetrics(value.metrics),
  }
}

const normalizeMessageRunProgress = (
  raw: Record<string, unknown>,
  messageCreatedAt: string
): MessageRunProgress | undefined => {
  const progressSource = Array.isArray(raw.progress)
    ? raw.progress
    : Array.isArray(raw.runProgress)
      ? raw.runProgress
      : Array.isArray(raw.run_progress)
        ? raw.run_progress
        : null
  if (!progressSource) return undefined

  const fallbackRunId = readString(raw.runId) ?? readString(raw.run_id)
  const entries = progressSource
    .map(item => normalizeProgressEntry(item, fallbackRunId))
    .filter((item): item is RunProgressEntry => Boolean(item))
    .sort((a, b) => a.seq - b.seq)

  if (entries.length === 0) return undefined

  const timestamps = entries
    .map(entry => entry.createdAt)
    .filter((value): value is string => Boolean(value))

  return {
    runId: entries[0].runId,
    startedAt: timestamps[0] ?? messageCreatedAt,
    updatedAt: timestamps.at(-1) ?? timestamps[0] ?? messageCreatedAt,
    entries,
  }
}

const normalizeRunTimelineItem = (
  value: unknown,
  fallbackChatId: string,
  fallbackRunId?: string,
  index = 0
): RunTimelineItem | null => {
  if (!isRecord(value)) return null

  const runId = readString(value.runId) ?? readString(value.run_id) ?? fallbackRunId
  const seq = readNumber(value.seq)
  const type = readRunTimelineItemType(value.type)
  if (!runId || seq === undefined || !type) return null

  const id =
    readString(value.id) ??
    readString(value.itemId) ??
    readString(value.item_id) ??
    createFallbackId(`run-item-${runId}`, index)

  return {
    id,
    chatId: readString(value.chatId) ?? readString(value.chat_id) ?? fallbackChatId,
    runId,
    seq,
    type,
    status: readRunTimelineItemStatus(value.status),
    phase: readString(value.phase),
    content: normalizeContent(value.content),
    artifactId: readString(value.artifactId) ?? readString(value.artifact_id) ?? null,
    createdAt: readString(value.createdAt) ?? readString(value.created_at),
    updatedAt: readString(value.updatedAt) ?? readString(value.updated_at),
  }
}

const normalizeRunTimelineItems = (
  value: unknown,
  fallbackChatId: string,
  fallbackRunId?: string
): RunTimelineItem[] | undefined => {
  if (!Array.isArray(value)) return undefined

  const items = value
    .map((item, index) => normalizeRunTimelineItem(item, fallbackChatId, fallbackRunId, index))
    .filter((item): item is RunTimelineItem => Boolean(item))
    .sort((a, b) => a.seq - b.seq)

  return items.length > 0 ? items : undefined
}

const normalizeCustomContent = (value: unknown): Message['customContent'] => {
  if (!isRecord(value) || !isRecord(value.metadata)) return undefined
  const component = readString(value.metadata.component)
  if (!component) return undefined

  return {
    metadata: {
      ...value.metadata,
      text: readString(value.metadata.text) ?? '',
      component,
    },
    data: value.data,
  }
}

const normalizeFlatComponentContent = (raw: Record<string, unknown>): Message['content'] | null => {
  const component = readString(raw.component)
  if (!component) return null

  if (component === 'travel_artifact') {
    return {
      component,
      text: raw.text,
      summary: raw.summary,
      artifact: raw.artifact,
    }
  }

  const metadata = Object.fromEntries(
    Object.entries(raw).filter(([key]) => !HISTORY_MESSAGE_FIELDS.has(key))
  )

  return {
    metadata: {
      ...metadata,
      component,
      text: readString(raw.text) ?? '',
    },
    data: raw.data ?? null,
  }
}

const normalizeMessage = (raw: unknown, fallbackChatId: string, index: number): Message | null => {
  if (!isRecord(raw)) return null

  const id =
    readString(raw.id) ??
    readString(raw.messageId) ??
    readString(raw.message_id) ??
    createFallbackId(`msg-${fallbackChatId}`, index)

  const chatId = readString(raw.chatId) ?? readString(raw.chat_id) ?? fallbackChatId
  const createdAt =
    readString(raw.createdAt) ?? readString(raw.created_at) ?? new Date().toISOString()

  const toolCalls = Array.isArray(raw.tool_calls)
    ? raw.tool_calls.filter(isRecord)
    : Array.isArray(raw.toolCalls)
      ? raw.toolCalls.filter(isRecord)
      : undefined

  const customContent = normalizeCustomContent(raw.customContent ?? raw.custom_content)

  const streamStatus = isRecord(raw.streamStatus) ? raw.streamStatus : undefined
  const runId = readString(raw.runId) ?? readString(raw.run_id)
  const runStatus = readString(raw.runStatus) ?? readString(raw.run_status)
  const runProgress = normalizeMessageRunProgress(raw, createdAt)
  const items = normalizeRunTimelineItems(raw.items, chatId, runId)
  const feedbackSource = isRecord(raw.feedback) ? raw.feedback : null
  const feedbackValue =
    feedbackSource?.value === 'up' || feedbackSource?.value === 'down'
      ? feedbackSource.value
      : undefined
  const feedback: ChatRunFeedback | null = feedbackValue
    ? {
        value: feedbackValue,
        artifactId: readString(feedbackSource?.artifactId) ?? null,
      }
    : null
  const fallbackComponentContent = normalizeFlatComponentContent(raw)
  const content =
    raw.content !== undefined
      ? normalizeContent(raw.content)
      : customContent
        ? { metadata: customContent.metadata, data: customContent.data }
        : (fallbackComponentContent ?? '')

  return {
    id,
    chatId,
    role: normalizeRole(raw.role),
    content,
    createdAt,
    customContent,
    tool_calls: toolCalls,
    status: normalizeMessageStatus(raw.status),
    streamStatus: streamStatus as Message['streamStatus'],
    runId,
    runStatus,
    items,
    runProgress,
    feedback,
  }
}

const readMessagesPayload = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload
  if (!isRecord(payload)) return []
  if (Array.isArray(payload.history)) return payload.history
  if (Array.isArray(payload.messages)) return payload.messages
  if (Array.isArray(payload.data)) return payload.data
  return []
}

const normalizeMessages = (payload: unknown, fallbackChatId: string): Message[] =>
  readMessagesPayload(payload)
    .map((item, index) => normalizeMessage(item, fallbackChatId, index))
    .filter((msg): msg is Message => Boolean(msg))

const normalizeChat = (raw: unknown, fallbackIndex = 0): Chat | null => {
  if (!isRecord(raw)) {
    if (typeof raw === 'string' && raw.length > 0) {
      const now = new Date().toISOString()
      return {
        id: raw,
        title: '',
        createdAt: now,
        finishedAt: null,
        lastActivityAt: now,
        isResumable: false,
        hasIncompleteMessage: false,
        messages: [],
      }
    }
    return null
  }

  const id =
    readString(raw.id) ??
    readString(raw.chatId) ??
    readString(raw.chat_id) ??
    createFallbackId('chat', fallbackIndex)

  const createdAt =
    readString(raw.createdAt) ??
    readString(raw.created_at) ??
    readString(raw.startedAt) ??
    readString(raw.started_at) ??
    new Date().toISOString()

  const finishedAt = readString(raw.finishedAt) ?? readString(raw.finished_at) ?? null

  const lastActivityAt =
    readString(raw.lastActivityAt) ?? readString(raw.last_activity_at) ?? finishedAt ?? createdAt

  return {
    id,
    title: readString(raw.title) ?? '',
    createdAt,
    finishedAt,
    lastActivityAt,
    isResumable: readBoolean(raw.isResumable) ?? readBoolean(raw.is_resumable) ?? false,
    hasIncompleteMessage:
      readBoolean(raw.hasIncompleteMessage) ?? readBoolean(raw.has_incomplete_message) ?? false,
    isPinned:
      typeof raw.isPinned === 'boolean'
        ? raw.isPinned
        : typeof raw.is_pinned === 'boolean'
          ? raw.is_pinned
          : false,
    messages: [],
  }
}

const readChatsPayload = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload
  if (!isRecord(payload)) return []
  if (Array.isArray(payload.chats)) return payload.chats
  if (Array.isArray(payload.data)) return payload.data
  return []
}

export class StreamStartError extends Error {
  status: number
  data: unknown

  constructor(status: number, message: string, data?: unknown) {
    super(message)
    this.name = 'StreamStartError'
    this.status = status
    this.data = data
  }
}

const readErrorPayload = async (
  response: Response
): Promise<{ message: string; data: unknown }> => {
  const isJson = response.headers.get('content-type')?.includes('application/json')
  if (!isJson) {
    const text = await response.text().catch(() => response.statusText)
    return { message: text || response.statusText, data: text }
  }

  const data = await response.json().catch(() => null)
  const message =
    (isRecord(data) && readString(data.message)) ||
    (isRecord(data) && readString(data.error)) ||
    response.statusText

  return { message, data }
}

async function processStream(
  response: Response,
  onEvent: (event: ChatRunSseEvent, eventId?: string) => void | Promise<void>,
  signal?: AbortSignal
): Promise<void> {
  const reader = response.body?.getReader()
  if (!reader) return

  const decoder = new TextDecoder('utf-8')
  let leftover = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const { events, leftover: nextLeftover } = parseSseChunk(chunk, leftover)
      leftover = nextLeftover

      for (const rawEvent of events) {
        const parsed = decodeSseEvent(rawEvent)
        if (parsed) {
          await onEvent(parsed, rawEvent.id)
        }
      }
    }
  } catch (error) {
    if (signal?.aborted) {
      await reader.cancel().catch(() => {})
      return
    }
    throw error
  } finally {
    reader.releaseLock()
  }
}

const resolveBaseHeaders = (): Promise<Record<string, string>> =>
  applySharedRequestHeaders({
    ...(http.defaults.headers.common as Record<string, string>),
    Accept: 'text/event-stream',
  })

export interface StreamTextRunBody {
  clientRequestId: string
  mode: 'new' | 'resume'
  content?: string
  resumeFromMessageId?: string
}

export interface StreamVoiceRunBody {
  clientRequestId: string
  mode: 'new' | 'resume'
  audioFile?: File
  resumeFromMessageId?: string
}

export interface RunAdmissionResponse {
  runId: string
  status: string
  assistantMessageId: string | null
  reused: boolean
  eventsUrl: string
}

export interface RunStatusResponse {
  runId: string
  chatId: string
  status: string
  assistantMessageId: string | null
  resumable: boolean
  startedAt: string | null
  completedAt: string | null
  replayCheckpointEventId: string | null
}

const normalizeRunStatus = (payload: unknown): RunStatusResponse => {
  const now = new Date().toISOString()
  if (!isRecord(payload)) {
    return {
      runId: '',
      chatId: '',
      status: 'FAILED',
      assistantMessageId: null,
      resumable: false,
      startedAt: now,
      completedAt: now,
      replayCheckpointEventId: null,
    }
  }

  return {
    runId: readString(payload.runId) ?? '',
    chatId: readString(payload.chatId) ?? '',
    status: readString(payload.status) ?? 'FAILED',
    assistantMessageId: readString(payload.assistantMessageId) ?? null,
    resumable: readBoolean(payload.resumable) ?? false,
    startedAt: readString(payload.startedAt) ?? null,
    completedAt: readString(payload.completedAt) ?? null,
    replayCheckpointEventId: readString(payload.replayCheckpointEventId) ?? null,
  }
}

export const chatApi = {
  async createChat(): Promise<Chat> {
    const { data } = await http.post<unknown>('/chats')
    const chat = normalizeChat(data)

    if (chat) {
      return chat
    }

    const now = new Date().toISOString()
    return {
      id: createFallbackId('chat'),
      title: '',
      createdAt: now,
      finishedAt: null,
      lastActivityAt: now,
      isResumable: false,
      hasIncompleteMessage: false,
      messages: [],
    }
  },

  async admitTextRun(
    chatId: string,
    body: StreamTextRunBody,
    signal?: AbortSignal
  ): Promise<RunAdmissionResponse> {
    const headers = await applySharedRequestHeaders({
      ...(http.defaults.headers.common as Record<string, string>),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    })
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/runs`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      credentials: 'include',
      signal,
    })
    if (!response.ok) {
      const { message, data } = await readErrorPayload(response)
      throw new StreamStartError(response.status, message, data)
    }
    return (await response.json()) as RunAdmissionResponse
  },

  async streamTextRun(
    chatId: string,
    body: StreamTextRunBody,
    onEvent: (event: ChatRunSseEvent, eventId?: string) => void | Promise<void>,
    signal?: AbortSignal
  ): Promise<void> {
    const headers = await resolveBaseHeaders()
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/messages/stream`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      credentials: 'include',
      signal,
    })

    if (!response.ok || !response.body) {
      const { message, data } = await readErrorPayload(response)
      throw new StreamStartError(response.status, message, data)
    }

    await processStream(response, onEvent, signal)
  },

  async streamVoiceRun(
    chatId: string,
    body: StreamVoiceRunBody,
    onEvent: (event: ChatRunSseEvent, eventId?: string) => void | Promise<void>,
    signal?: AbortSignal
  ): Promise<void> {
    const formData = new FormData()
    formData.append('clientRequestId', body.clientRequestId)
    formData.append('mode', body.mode)

    if (body.mode === 'new' && body.audioFile) {
      formData.append('audio', body.audioFile)
    }

    if (body.mode === 'resume' && body.resumeFromMessageId) {
      formData.append('resumeFromMessageId', body.resumeFromMessageId)
    }

    const headers = await resolveBaseHeaders()
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/messages/voice/stream`, {
      method: 'POST',
      headers,
      body: formData,
      credentials: 'include',
      signal,
    })

    if (!response.ok || !response.body) {
      const { message, data } = await readErrorPayload(response)
      throw new StreamStartError(response.status, message, data)
    }

    await processStream(response, onEvent, signal)
  },

  async streamRunEvents(
    runId: string,
    lastEventId: string | null,
    onEvent: (event: ChatRunSseEvent, eventId?: string) => void | Promise<void>,
    signal?: AbortSignal
  ): Promise<void> {
    const headers = await resolveBaseHeaders()
    if (lastEventId) headers['Last-Event-ID'] = lastEventId
    const response = await fetch(`${http.defaults.baseURL}/chat-runs/${runId}/events`, {
      method: 'GET',
      headers,
      credentials: 'include',
      signal,
    })

    if (!response.ok || !response.body) {
      const { message, data } = await readErrorPayload(response)
      throw new StreamStartError(response.status, message, data)
    }
    await processStream(response, onEvent, signal)
  },

  async cancelRun(runId: string): Promise<{ runId: string; status: string }> {
    const { data } = await http.post<{ runId: string; status: string }>(
      `/chat-runs/${runId}/cancel`
    )
    return data
  },

  async getRunStatus(runId: string): Promise<RunStatusResponse> {
    const { data } = await http.get<unknown>(`/chat-runs/${runId}`)
    return normalizeRunStatus(data)
  },

  async setRunFeedback(
    runId: string,
    value: ChatRunFeedbackValue,
    artifactId?: string | null
  ): Promise<ChatRunFeedback> {
    const { data } = await http.put<{
      value: ChatRunFeedbackValue
      artifactId: string | null
    }>(`/chat-runs/${runId}/feedback`, {
      value,
      ...(artifactId ? { artifactId } : {}),
    })
    return {
      value: data.value,
      artifactId: data.artifactId ?? null,
    }
  },

  async deleteRunFeedback(runId: string): Promise<void> {
    await http.delete(`/chat-runs/${runId}/feedback`)
  },

  async getHistory(chatId: string, signal?: AbortSignal): Promise<Message[]> {
    const { data } = await http.get<unknown>(`/chats/${chatId}/history`, { signal })
    return normalizeMessages(data, chatId)
  },

  async listUserChats(page = 1, limit = 30): Promise<Chat[]> {
    const { data } = await http.get<unknown>('/users/chats', {
      params: { page, limit },
    })

    return readChatsPayload(data)
      .map((chat, index) => normalizeChat(chat, index))
      .filter((chat): chat is Chat => Boolean(chat))
  },

  async togglePinChat(
    chatId: string,
    isPinned: boolean
  ): Promise<{ id: string; isPinned: boolean }> {
    const { data } = await http.patch<{ id: string; isPinned: boolean }>(`/chats/${chatId}/pin`, {
      isPinned,
    })
    return data
  },

  async deleteChat(chatId: string): Promise<void> {
    await http.delete(`/chats/${chatId}`)
  },

  async renameChat(chatId: string, title: string): Promise<{ id: string; title: string }> {
    const { data } = await http.patch<{ id: string; title: string }>(`/chats/${chatId}/rename`, {
      title,
    })
    return data
  },

  async getAutocompleteSuggestions(
    query: string
  ): Promise<{ query: string; suggestions: string[] }> {
    const { data } = await http.post<{ query: string; suggestions: string[] }>('/autocomplete', {
      query,
    })
    return data
  },
}

export const isHttpConflictError = (error: unknown): error is HttpError =>
  error instanceof HttpError && error.status === 409
