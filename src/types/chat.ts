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