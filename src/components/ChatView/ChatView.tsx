// src/components/ChatView.tsx
import { Box, Paper } from '@mui/material';
import { useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { MessageInput } from './MessageInput';
import MessageList from '../ChatInterface/MessageList';
import { useChatHistory } from '../../hooks/useChatHistory';

export const ChatView = () => {
  const { messages, loadingHistory } = useChat();

  const listRef = useRef<HTMLUListElement>(null);
  const { sentinelRef } = useChatHistory(listRef.current);

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Header */}
      {/* <Paper elevation={1} sx={{ p: 2 }}>
        <Typography variant="h6">{selectedChat.title || 'Untitled chat'}</Typography>
      </Paper> */}

      {/* Scrollable message list container */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          padding: '0 calc((100% - 1000px) / 2)',
        }}
        className="scrollable"
      >
        <MessageList messages={messages} loading={false} />
      </Box>

      {/* Fixed input area at bottom */}
      <MessageInput />
      {/* Global overlay while we fetch the whole history */}
    </Box>
  );
};
