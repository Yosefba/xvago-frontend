'use client';

import { useRef, useCallback } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { MessageInput } from './MessageInput';
import MessageList from '../ChatInterface/MessageList';
import { useChatHistory } from '../../hooks/useChatHistory';
import { ScrollArea } from '../ui/scroll-area';

export const ChatView = () => {
  const { messages } = useChat();

  const listRef = useRef<HTMLElement | null>(null);

  // Attach ref to the ScrollArea viewport element
  const handleScrollAreaRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      // Find the viewport element inside the ScrollArea (this is the actual scrollable container)
      const viewport = node.querySelector('[data-slot="scroll-area-viewport"]') as HTMLElement;
      if (viewport) {
        listRef.current = viewport;
      }
    } else {
      listRef.current = null;
    }
  }, []);

  useChatHistory(listRef);

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* Scrollable message list container */}
      <ScrollArea ref={handleScrollAreaRef} className="flex-1 overflow-y-scroll">
        <MessageList messages={messages} loading={false} />
      </ScrollArea>
      {/* Input area - transitions from middle to bottom */}
      <MessageInput />
    </div>
  );
};
