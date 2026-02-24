import { Chat, Message, MessageStatus } from '../../types/chat'
import { http } from './client'
import { decodeSseEvent, parseSseChunk } from './utils'

export interface BaseMessage {
  seq?: number
  role: 'user' | 'assistant'
  createdAt?: string
}

export interface CustomMessage extends BaseMessage {
  content: unknown
  type: 'custom'
}

export interface TextMessage extends BaseMessage {
  content: string
  type: 'text'
}

export interface PlaceholderMessage extends BaseMessage {
  type: 'placeholder'
  content: ''
  status: 'pending'
}

export interface AssistantMessage extends BaseMessage {
  type: 'assistant'
  content: string | unknown
}

export type ChatMessage = TextMessage | CustomMessage | PlaceholderMessage | AssistantMessage

/* ---------- guards (optional) ---------- */
export const isPlaceholder = (msg: ChatMessage): msg is PlaceholderMessage =>
  msg.type === 'placeholder'

export const isText = (msg: ChatMessage): msg is TextMessage => msg.type === 'text'

export const isCustom = (msg: ChatMessage): msg is CustomMessage => msg.type === 'custom'

/** Return type matches whatever your backend sends back (usually the created chat). */
export interface Chats {
  id: string
  title: string
  startedAt: string
  messages: ChatMessage[]
}

export interface ChatHistory {
  seq?: number
  id: string
  history: ChatMessage[]
}

export interface UserChats {
  page: number
  limit: number
  totalChats: number
  chats: Chat[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const readString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  return value.length > 0 ? value : undefined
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

const normalizeStatus = (value: unknown): MessageStatus => {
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

const normalizeMessage = (raw: unknown, fallbackChatId: string, index: number): Message | null => {
  if (!isRecord(raw)) return null

  const id =
    readString(raw.id) ??
    readString(raw.messageId) ??
    readString(raw.message_id) ??
    createFallbackId(`msg-${fallbackChatId}`, index)

  const chatId = readString(raw.chatId) ?? readString(raw.chat_id) ?? fallbackChatId

  const createdAt = readString(raw.createdAt) ?? readString(raw.created_at) ?? new Date().toISOString()

  const toolCalls = Array.isArray(raw.tool_calls) ? raw.tool_calls.filter(isRecord) : undefined
  const customContent =
    isRecord(raw.customContent) &&
    isRecord(raw.customContent.metadata) &&
    typeof raw.customContent.metadata.text === 'string' &&
    typeof raw.customContent.metadata.component === 'string'
      ? {
          metadata: {
            ...raw.customContent.metadata,
            text: raw.customContent.metadata.text,
            component: raw.customContent.metadata.component,
          },
          data: raw.customContent.data,
        }
      : undefined
  const streamStatus = isRecord(raw.streamStatus) ? raw.streamStatus : undefined

  return {
    id,
    chatId,
    role: normalizeRole(raw.role),
    content: normalizeContent(raw.content),
    createdAt,
    customContent,
    tool_calls: toolCalls,
    status: normalizeStatus(raw.status),
    streamStatus: streamStatus as Message['streamStatus'],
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
      return {
        id: raw,
        title: '',
        createdAt: new Date().toISOString(),
        finishedAt: '',
        messages: [],
      }
    }
    return null
  }

  const id =
    readString(raw.id) ?? readString(raw.chatId) ?? readString(raw.chat_id) ?? createFallbackId('chat', fallbackIndex)
  const createdAt =
    readString(raw.createdAt) ?? readString(raw.created_at) ?? readString(raw.startedAt) ?? new Date().toISOString()
  const finishedAt = readString(raw.finishedAt) ?? readString(raw.finished_at) ?? ''
  const title = readString(raw.title) ?? ''

  return {
    id,
    title,
    createdAt,
    finishedAt,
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

// ============== Streaming Helper ==============

interface StreamCallbacks {
  onChunk: (delta: string) => void
  onCustomData: (customData: Record<string, unknown>) => void
  onTitle: (title: string) => void
  onStatus?: (status: string, message?: string) => void
  onTranscription?: (text: string) => void
}

/**
 * Shared SSE stream processing logic used by all streaming endpoints
 */
async function processStream(
  response: Response,
  callbacks: StreamCallbacks,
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
        if (!parsed) continue

        switch (parsed.type) {
          case 'transcription':
            if (parsed.transcription && callbacks.onTranscription) {
              callbacks.onTranscription(parsed.transcription)
            }
            break
          case 'token':
            if (parsed.token) {
              callbacks.onChunk(parsed.token)
            }
            break
          case 'done':
            if (callbacks.onStatus) {
              callbacks.onStatus('', undefined)
            }
            return
          case 'error':
            if (callbacks.onStatus) {
              callbacks.onStatus('', undefined)
            }
            throw new Error(parsed.errorMessage ?? 'Streaming error')
          case 'message':
            if (parsed.message) {
              // Message type from decodeSseEvent is compatible with Record<string, unknown>
              callbacks.onCustomData(parsed.message as unknown as Record<string, unknown>)
            }
            break
          case 'title':
            if (parsed.title) {
              callbacks.onTitle(parsed.title)
            }
            break
          case 'status':
            if (parsed.status && callbacks.onStatus) {
              callbacks.onStatus(parsed.status, parsed.statusMessage)
            }
            break
        }
      }
    }
  } catch (err) {
    if (signal?.aborted) {
      await reader.cancel().catch(() => {})
      return
    }
    throw err
  } finally {
    reader?.releaseLock()
  }
}

// ============== Chat API ==============

export const chatApi = {
  // 1️⃣ Create a new chat → returns the new chat id
  async createChat(): Promise<Chat> {
    const { data } = await http.post<unknown>('/chats')
    const chat = normalizeChat(data)

    if (chat) {
      return chat
    }

    return {
      id: createFallbackId('chat'),
      title: '',
      createdAt: new Date().toISOString(),
      finishedAt: '',
      messages: [],
    }
  },

  // 2️⃣ Post a message (streaming response)
  async postMessageStream(
    chatId: string,
    content: string,
    onChunk: (delta: string) => void,
    onCustomData: (customData: Record<string, unknown>) => void,
    onTitle: (title: string) => void,
    onStatus?: (status: string, message?: string) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/message/stream`, {
      method: 'POST',
      headers: {
        ...(http.defaults.headers.common as Record<string, string>),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
      credentials: 'include',
      signal,
    })
    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Message stream failed: ${err}`)
    }

    await processStream(response, { onChunk, onCustomData, onTitle, onStatus }, signal)
  },

  // 3️⃣ Get whole history (JSON array)
  async getHistory(chatId: string, signal?: AbortSignal): Promise<Message[]> {
    const { data } = await http.get<unknown>(`/chats/${chatId}/history`, { signal })
    return normalizeMessages(data, chatId)
  },

  // 4️⃣ List all chats for a user (no messages)
  async listUserChats(
    /** page & limit are optional; defaults are set backend‑side */
    page = 1,
    limit = 30
  ): Promise<Chat[]> {
    const { data } = await http.get<unknown>('/users/chats', {
      params: { page, limit },
    })

    return readChatsPayload(data)
      .map((chat, index) => normalizeChat(chat, index))
      .filter((chat): chat is Chat => Boolean(chat))
  },

  // 5️⃣ Cancel an ongoing stream
  async cancelStream(chatId: string): Promise<void> {
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/stream/cancel`, {
      method: 'POST',
      headers: {
        ...(http.defaults.headers.common as Record<string, string>),
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    })
    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Cancel stream failed: ${err}`)
    }
  },

  // 6️⃣ Resume a cancelled/incomplete stream
  async resumeStream(
    chatId: string,
    onChunk: (delta: string) => void,
    onCustomData: (customData: Record<string, unknown>) => void,
    onTitle: (title: string) => void,
    onStatus?: (status: string, message?: string) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/message/stream`, {
      method: 'POST',
      headers: {
        ...(http.defaults.headers.common as Record<string, string>),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content: '', resume: true }),
      credentials: 'include',
      signal,
    })
    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Resume stream failed: ${err}`)
    }

    await processStream(response, { onChunk, onCustomData, onTitle, onStatus }, signal)
  },

  // 7️⃣ Pin/Unpin a chat
  async togglePinChat(
    chatId: string,
    isPinned: boolean
  ): Promise<{ id: string; isPinned: boolean }> {
    const { data } = await http.patch<{ id: string; isPinned: boolean }>(`/chats/${chatId}/pin`, {
      isPinned,
    })
    return data
  },

  // 8️⃣ Delete a chat
  async deleteChat(chatId: string): Promise<void> {
    await http.delete(`/chats/${chatId}`)
  },

  // 9️⃣ Rename a chat
  async renameChat(chatId: string, title: string): Promise<{ id: string; title: string }> {
    const { data } = await http.patch<{ id: string; title: string }>(`/chats/${chatId}/rename`, {
      title,
    })
    return data
  },

  // 🔟 Autocomplete suggestions
  async getAutocompleteSuggestions(
    query: string
  ): Promise<{ query: string; suggestions: string[] }> {
    const { data } = await http.post<{ query: string; suggestions: string[] }>('/autocomplete', {
      query,
    })
    return data
  },

  // 🎤 Voice message streaming
  async postVoiceMessageStream(
    chatId: string,
    audioFile: File,
    onTranscription: (text: string) => void,
    onChunk: (delta: string) => void,
    onCustomData: (customData: Record<string, unknown>) => void,
    onTitle: (title: string) => void,
    onStatus?: (status: string, message?: string) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const formData = new FormData()
    formData.append('audio', audioFile)

    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/message/voice/stream`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
      signal,
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Voice message stream failed: ${err}`)
    }

    await processStream(
      response,
      { onChunk, onCustomData, onTitle, onStatus, onTranscription },
      signal
    )
  },
}
