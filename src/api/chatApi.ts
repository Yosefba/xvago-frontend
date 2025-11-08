import axios from 'axios';
import { Chat, Message } from '../types/chat';
import { http } from './client';
import { decodeSseEvent, parseSseChunk } from './utils';

export interface BaseMessage {
  seq?: number;
  role: 'user' | 'assistant';
  createdAt?: string;
}

export interface CustomMessage extends BaseMessage {
  content: unknown;
  type: 'custom';
}

export interface TextMessage extends BaseMessage {
  content: string;
  type: 'text';
}

export interface PlaceholderMessage extends BaseMessage {
  type: 'placeholder';
  content: '';
  status: 'pending';
}

export interface AssistantMessage extends BaseMessage {
  type: 'assistant';
  content: string | unknown;
}

export type ChatMessage = TextMessage | CustomMessage | PlaceholderMessage | AssistantMessage;

/* ---------- guards (optional) ---------- */
export const isPlaceholder = (msg: ChatMessage): msg is PlaceholderMessage => msg.type === 'placeholder';

export const isText = (msg: ChatMessage): msg is TextMessage => msg.type === 'text';

export const isCustom = (msg: ChatMessage): msg is CustomMessage => msg.type === 'custom';

/** Return type matches whatever your backend sends back (usually the created chat). */
export interface Chats {
  id: string;
  title: string;
  startedAt: string;
  messages: ChatMessage[];
}

export interface ChatHistory {
  seq?: number;
  id: string;
  history: ChatMessage[];
}

export interface UserChats {
  page: number;
  limit: number;
  totalChats: number;
  chats: Chat[];
}

/**
 * POST /chats
 */
export async function createChat(): Promise<Chat> {
  const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/chats`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (!response.ok) {
    // Let the UI layer decide how to surface the error
    const errorBody = await response.text();
    throw new Error(`Chat creation failed (${response.status}): ${errorBody}`);
  }

  // Assuming the backend returns the newly created chat as JSON
  return response.json();
}

/**
 * Helper that only fetches the **history** (messages) for a given chat.
 * It does **not** return the whole Chat object – you already have that list
 * in your context.
 */
export async function fetchChatHistory(chatId: string, p0: { signal: AbortSignal }): Promise<ChatHistory> {
  const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/chats/${encodeURIComponent(chatId)}/history`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });

  if (!response.ok) {
    const txt = await response.text();
    throw new Error(`History fetch failed (${response.status}): ${txt}`);
  }

  return (await response.json()) as ChatHistory;
}

/**
 * Calls GET /users/chats
 */
export const getUserChats = async (token?: string, page = 1, limit = 20): Promise<UserChats> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.get<UserChats>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/users/chats`, {
    params: { page, limit },
    headers,
    withCredentials: true,
  });
  return resp.data;
};

export const chatApi = {
  // 1️⃣ Create a new chat → returns the new chat id
  async createChat(): Promise<Chat> {
    const { data } = await http.post<Chat>('/chats');
    return { ...data, messages: [] };
  },

  // 2️⃣ Post a message (streaming response)
  async postMessageStream(
    chatId: string,
    content: string,
    onChunk: (delta: string) => void,
    onCustomData: (customData: any) => void,
    onTitle: (title: string) => void,
    onStatus?: (status: string, message?: string) => void,
    signal?: AbortSignal,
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
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Message stream failed: ${err}`);
    }

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder('utf-8');
    let leftover = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });

        const { events, leftover: nextLeftover } = parseSseChunk(chunk, leftover);
        leftover = nextLeftover;

        for (const rawEvent of events) {
          const parsed = decodeSseEvent(rawEvent);
          if (!parsed) continue; // comment line or unknown format

          switch (parsed.type) {
            case 'token':
              if (parsed.token) {
                onChunk(parsed.token);
              }
              break;
            case 'done':
              // Clear status when stream completes
              if (onStatus) {
                onStatus('', undefined);
              }
              return;
            case 'error':
              // Clear status when error occurs
              if (onStatus) {
                onStatus('', undefined);
              }
              throw new Error(parsed.errorMessage ?? 'Streaming error');
            case 'message':
              if (parsed.message) {
                onCustomData(parsed.message);
              }
              break;
            case 'title':
              if (parsed.title) {
                onTitle(parsed.title);
              }
              break;
            case 'status':
              if (parsed.status && onStatus) {
                onStatus(parsed.status, parsed.statusMessage);
              }
              break;
          }
        }
      }
    } catch (err) {
      if (signal?.aborted) {
        console.log('Stream aborted by user');
        await reader.cancel().catch(() => {});
        return;
      }
      // For non-abort errors, re-throw them. The finally block will handle cleanup.
      throw err;
    } finally {
      reader?.releaseLock();
    }
  },

  // 3️⃣ Get whole history (JSON array)
  async getHistory(chatId: string): Promise<Message[]> {
    const { data } = await http.get<Message[]>(`/chats/${chatId}/history`);
    return (data as any).history;
  },

  // 4️⃣ Paginated messages (page starts at 1)
  async getMessagesPage(chatId: string, offset: number, limit: number): Promise<Message[]> {
    const { data } = await http.get<Message[]>(`/chats/${chatId}/messages`, { params: { offset, limit } });
    return data;
  },

  // 5️⃣ List all chats for a user (no messages)
  async listUserChats(
    /** page & limit are optional; defaults are set backend‑side */
    page = 1,
    limit = 30,
  ): Promise<Chat[]> {
    const { data } = await http.get<Chat[]>('/users/chats', {
      params: { page, limit },
    });
    return (data as any).chats;
  },

  // 6️⃣ Cancel an ongoing stream
  async cancelStream(chatId: string): Promise<void> {
    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/stream/cancel`, {
      method: 'POST',
      headers: {
        ...(http.defaults.headers.common as Record<string, string>),
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Cancel stream failed: ${err}`);
    }
  },

  // 7️⃣ Resume a cancelled/incomplete stream
  async resumeStream(
    chatId: string,
    onChunk: (delta: string) => void,
    onCustomData: (customData: any) => void,
    onTitle: (title: string) => void,
    onStatus?: (status: string, message?: string) => void,
    signal?: AbortSignal,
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
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Resume stream failed: ${err}`);
    }

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder('utf-8');
    let leftover = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });

        const { events, leftover: nextLeftover } = parseSseChunk(chunk, leftover);
        leftover = nextLeftover;

        for (const rawEvent of events) {
          const parsed = decodeSseEvent(rawEvent);
          if (!parsed) continue;

          switch (parsed.type) {
            case 'token':
              if (parsed.token) {
                onChunk(parsed.token);
              }
              break;
            case 'done':
              // Clear status when stream completes
              if (onStatus) {
                onStatus('', undefined);
              }
              return;
            case 'error':
              // Clear status when error occurs
              if (onStatus) {
                onStatus('', undefined);
              }
              throw new Error(parsed.errorMessage ?? 'Streaming error');
            case 'message':
              if (parsed.message) {
                onCustomData(parsed.message);
              }
              break;
            case 'title':
              if (parsed.title) {
                onTitle(parsed.title);
              }
              break;
            case 'status':
              if (parsed.status && onStatus) {
                onStatus(parsed.status, parsed.statusMessage);
              }
              break;
          }
        }
      }
    } catch (err) {
      if (signal?.aborted) {
        console.log('Stream aborted by user');
        await reader.cancel().catch(() => {});
        return;
      }
      throw err;
    } finally {
      reader?.releaseLock();
    }
  },

  // 8️⃣ Pin/Unpin a chat
  async togglePinChat(chatId: string, isPinned: boolean): Promise<{ id: string; isPinned: boolean }> {
    const { data } = await http.patch<{ id: string; isPinned: boolean }>(`/chats/${chatId}/pin`, { isPinned });
    return data;
  },

  // 9️⃣ Delete a chat
  async deleteChat(chatId: string): Promise<void> {
    await http.delete(`/chats/${chatId}`);
  },

  // 🔟 Rename a chat
  async renameChat(chatId: string, title: string): Promise<{ id: string; title: string }> {
    const { data } = await http.patch<{ id: string; title: string }>(`/chats/${chatId}/rename`, { title });
    return data;
  },

  // 🔀 Autocomplete suggestions
  async getAutocompleteSuggestions(query: string): Promise<{ query: string; suggestions: string[] }> {
    const { data } = await http.post<{ query: string; suggestions: string[] }>('/autocomplete', { query });
    return data;
  },

  // 🎤 Voice message streaming
  async postVoiceMessageStream(
    chatId: string,
    audioFile: File,
    onTranscription: (text: string) => void,
    onChunk: (delta: string) => void,
    onCustomData: (customData: any) => void,
    onTitle: (title: string) => void,
    onStatus?: (status: string, message?: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const formData = new FormData();
    formData.append('audio', audioFile);

    const response = await fetch(`${http.defaults.baseURL}/chats/${chatId}/message/voice/stream`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
      signal,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Voice message stream failed: ${err}`);
    }

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder('utf-8');
    let leftover = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });

        const { events, leftover: nextLeftover } = parseSseChunk(chunk, leftover);
        leftover = nextLeftover;

        for (const rawEvent of events) {
          const parsed = decodeSseEvent(rawEvent);
          if (!parsed) continue;

          switch (parsed.type) {
            case 'transcription':
              // First event: user's transcribed message
              if (parsed.transcription) {
                onTranscription(parsed.transcription);
              }
              break;
            case 'token':
              if (parsed.token) {
                onChunk(parsed.token);
              }
              break;
            case 'done':
              if (onStatus) {
                onStatus('', undefined);
              }
              return;
            case 'error':
              if (onStatus) {
                onStatus('', undefined);
              }
              throw new Error(parsed.errorMessage ?? 'Streaming error');
            case 'message':
              if (parsed.message) {
                onCustomData(parsed.message);
              }
              break;
            case 'title':
              if (parsed.title) {
                onTitle(parsed.title);
              }
              break;
            case 'status':
              if (parsed.status && onStatus) {
                onStatus(parsed.status, parsed.statusMessage);
              }
              break;
          }
        }
      }
    } catch (err) {
      if (signal?.aborted) {
        console.log('Voice stream aborted by user');
        await reader.cancel().catch(() => {});
        return;
      }
      throw err;
    } finally {
      reader?.releaseLock();
    }
  },
};
