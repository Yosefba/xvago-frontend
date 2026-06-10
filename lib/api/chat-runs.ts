import type { ChatRunFeedback, ChatRunFeedbackValue } from '@/types/chat'
import { applySharedRequestHeaders, http } from './client'
import { unwrapApiData } from './unwrapApiData'
import { ChatRunSseEvent, decodeSseEvent, parseSseChunk } from './utils'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const readString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

const readBoolean = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined

export class StreamStartError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly data?: unknown
  ) {
    super(message)
    this.name = 'StreamStartError'
  }
}

async function readErrorPayload(response: Response): Promise<{ message: string; data: unknown }> {
  const isJson = response.headers.get('content-type')?.includes('application/json')
  if (!isJson) {
    const text = await response.text().catch(() => response.statusText)
    return { message: text || response.statusText, data: text }
  }
  const data = await response.json().catch(() => null)
  return {
    message:
      (isRecord(data) && readString(data.message)) ||
      (isRecord(data) && readString(data.error)) ||
      response.statusText,
    data,
  }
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
      const parsed = parseSseChunk(decoder.decode(value, { stream: true }), leftover)
      leftover = parsed.leftover
      for (const rawEvent of parsed.events) {
        const event = decodeSseEvent(rawEvent)
        if (event) await onEvent(event, rawEvent.id)
      }
    }
  } catch (error) {
    if (signal?.aborted) {
      await reader.cancel().catch(() => undefined)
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

function normalizeRunStatus(payload: unknown): RunStatusResponse {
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

export const chatRunApi = {
  async admitTextRun(chatId: string, body: StreamTextRunBody, signal?: AbortSignal) {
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
      const error = await readErrorPayload(response)
      throw new StreamStartError(response.status, error.message, error.data)
    }
    return unwrapApiData(await response.json()) as RunAdmissionResponse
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
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'include',
      signal,
    })
    if (!response.ok || !response.body) {
      const error = await readErrorPayload(response)
      throw new StreamStartError(response.status, error.message, error.data)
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
    if (body.mode === 'new' && body.audioFile) formData.append('audio', body.audioFile)
    if (body.mode === 'resume' && body.resumeFromMessageId) {
      formData.append('resumeFromMessageId', body.resumeFromMessageId)
    }
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/messages/voice/stream`, {
      method: 'POST',
      headers: await resolveBaseHeaders(),
      body: formData,
      credentials: 'include',
      signal,
    })
    if (!response.ok || !response.body) {
      const error = await readErrorPayload(response)
      throw new StreamStartError(response.status, error.message, error.data)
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
      headers,
      credentials: 'include',
      signal,
    })
    if (!response.ok || !response.body) {
      const error = await readErrorPayload(response)
      throw new StreamStartError(response.status, error.message, error.data)
    }
    await processStream(response, onEvent, signal)
  },

  async cancelRun(runId: string): Promise<{ runId: string; status: string }> {
    return (await http.post<{ runId: string; status: string }>(`/chat-runs/${runId}/cancel`)).data
  },

  async getRunStatus(runId: string): Promise<RunStatusResponse> {
    return normalizeRunStatus((await http.get<unknown>(`/chat-runs/${runId}`)).data)
  },

  async setRunFeedback(
    runId: string,
    value: ChatRunFeedbackValue,
    artifactId?: string | null
  ): Promise<ChatRunFeedback> {
    const { data } = await http.put<{ value: ChatRunFeedbackValue; artifactId: string | null }>(
      `/chat-runs/${runId}/feedback`,
      { value, ...(artifactId ? { artifactId } : {}) }
    )
    return { value: data.value, artifactId: data.artifactId ?? null }
  },

  async deleteRunFeedback(runId: string): Promise<void> {
    await http.delete(`/chat-runs/${runId}/feedback`)
  },
}
