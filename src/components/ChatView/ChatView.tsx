// src/components/ChatView.tsx
import { Box, Paper, Typography } from '@mui/material';
import { useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { MessageInput } from './MessageInput';
import MessageList from '../ChatInterface/MessageList';
import { useChatHistory } from '../../hooks/useChatHistory';
import { SearchPreviewWidget } from '../SearchWidget';

export const ChatView = () => {
  const { messages, loadingHistory, chatId } = useChat();

  const listRef = useRef<HTMLUListElement>(null);
  const { sentinelRef } = useChatHistory(listRef.current);

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Scrollable message list container */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
        className="scrollable"
      >
        <MessageList messages={messages} loading={false} />
        {!chatId && <SearchPreviewWidget />}
      </Box>
      {/* Input area - transitions from middle to bottom */}
      <MessageInput />
    </Box>
  );
};
