'use client';

import { useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { MessageInput } from './MessageInput';
import MessageList from '../ChatInterface/MessageList';
import { useChatHistory } from '../../hooks/useChatHistory';
import { ScrollArea } from '../ui/scroll-area';

export const ChatView = () => {
  const { messages } = useChat();

  const listRef = useRef<HTMLUListElement>(null);
  const { sentinelRef } = useChatHistory(listRef.current);

  return (
    <div className="h-full flex flex-col relative overflow-hidden">
      {/* Scrollable message list container */}
      <ScrollArea className="flex-1 overflow-y-scroll">
        <MessageList messages={messages} loading={false} />
      </ScrollArea>
      {/* Input area - transitions from middle to bottom */}
      <MessageInput />
    </div>
  );
};
