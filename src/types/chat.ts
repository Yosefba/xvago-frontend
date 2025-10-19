// src/api/types.ts
export interface Chat {
    id: string; // chatId
    title: string; // could be first message or a custom title
    createdAt: string; // ISO string
    finishedAt: string;
    messages?: Message[];
}

export interface customContent {
    metadata: {
        text: string;
        component: string;
        [key: string]: unknown;
    };
    data: any;
}

export interface Message {
    id: string;
    chatId: string;
    role: 'user' | 'assistant' | 'tool';
    content: string | any;
    createdAt: string;
    customContent?: customContent;
    tool_calls?: any[]
}
