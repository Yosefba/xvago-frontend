// src/api/types.ts
export interface Chat {
  id: string; // chatId
  title: string; // could be first message or a custom title
  createdAt: string; // ISO string
  finishedAt: string;
  messages?: Message[];
  isPinned?: boolean; // Whether the chat is pinned to the top
}

export interface customContent {
  metadata: {
    text: string;
    component: string;
    [key: string]: unknown;
  };
  data: any;
}

export enum MessageStatus {
  PENDING = 'PENDING', // Queued for generation
  STREAMING = 'STREAMING', // Currently generating
  COMPLETED = 'COMPLETED', // Finished successfully
  INCOMPLETE = 'INCOMPLETE', // Cancelled/interrupted
  ERROR = 'ERROR', // Failed
}

export interface Message {
  id: string;
  chatId: string;
  role: 'user' | 'assistant' | 'tool';
  content: string | any;
  createdAt: string;
  customContent?: customContent;
  tool_calls?: any[];
  status: MessageStatus;
  streamStatus?: {
    status: 'thinking' | 'searching' | 'analyzing' | 'processing';
    message?: string;
  };
}
