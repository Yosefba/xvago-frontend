import axios from "axios";

// src/api/chatApi.ts
export interface CreateChatDto {
  /** Whatever fields your backend expects, e.g. title, participants, … */
}


export interface BaseMessage {
  seq?: number;
  role: "user" | "assistant";
  createdAt?: string
}

export interface CustomMessage extends BaseMessage{
  content: unknown;
  type: "custom";
}

export interface TextMessage extends BaseMessage {
  content: string;
  type: "text";
}

export interface PlaceholderMessage extends BaseMessage {
  type: "placeholder",
  content: "",
  status: "pending"
}

export interface AssistantMessage extends BaseMessage {
  type: "assistant",
  content: string | unknown
}

export type ChatMessage =
  | TextMessage
  | CustomMessage
  | PlaceholderMessage
  | AssistantMessage;

  /* ---------- guards (optional) ---------- */
export const isPlaceholder = (msg: ChatMessage): msg is PlaceholderMessage =>
  msg.type === "placeholder";

export const isText = (msg: ChatMessage): msg is TextMessage =>
  msg.type === "text";

export const isCustom = (msg: ChatMessage): msg is CustomMessage =>
  msg.type === "custom";

/** Return type matches whatever your backend sends back (usually the created chat). */
export interface Chat {
  id: string;
  title: string;
  startedAt: string;
  messages: ChatMessage[]
}

export interface ChatHistory {
  seq?: number;
  id: string,
  history: ChatMessage[]
}

export interface UserChats {
  page: number,
  limit: number,
  totalChats: number,
  chats: Chat[]
}

/**
 * POST /chats
 */
export async function createChat(payload: CreateChatDto): Promise<Chat> {
  const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/chats`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: 'include',
    body: JSON.stringify(payload),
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
export async function fetchChatHistory(chatId: string, p0: { signal: AbortSignal; }): Promise<ChatHistory> {
  const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/chats/${encodeURIComponent(chatId)}/history`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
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
export const getUserChats = async (
  token?: string,
  page = 1,
  limit = 20,
): Promise<UserChats> => {
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const resp = await axios.get<UserChats>(
    `${import.meta.env.VITE_REACT_APP_API_URL}/api/users/chats`,
    {
      params: { page, limit },
      headers,
      withCredentials: true,
    }
  );
  return resp.data;
};