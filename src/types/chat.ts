// src/api/types.ts
export interface Chat {
  id: string;               // chatId
  title: string;           // could be first message or a custom title
  createdAt: string;        // ISO string
  updatedAt: string;
  messages?: Message[]
}

export interface Message {
  id: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
