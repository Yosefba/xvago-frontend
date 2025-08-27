export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  status: 'sending' | 'sent' | 'error';
  reactions?: Reaction[];
}

export interface Reaction {
  emoji: string;
  count: number;
  userReacted: boolean;
}

export interface ChatState {
  messages: Message[];
  isTyping: boolean;
  error: string | null;
}

export interface ChatConfig {
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

// src/types/chat.ts –‑ keep all types in one place
export type ChatId = string;

export interface ChatMessage {
  /** Unique id of the message –‑ typically a UUID */
  id: string;
  /** The author of the message */
  role: "user" | "assistant" | "system";
  /** Raw content (could be markdown, plain text, …) */
  content: string;
  /** Optional timestamp –‑ used for ordering UI */
  createdAt?: string | Date;
}

export interface Chat {
  /** Primary key –‑ do **not** rename without updating the provider */
  chatId: ChatId;
  /** Human‑readable title shown in the list */
  title: string;
  /** Optional short description */
  description?: string;
  /** Array of messages –‑ may be omitted until the chat is opened */
  messages?: ChatMessage[];
  /** When the chat was created –‑ useful for sorting */
  createdAt?: string | Date;
}
