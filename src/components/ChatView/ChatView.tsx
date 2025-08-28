// src/components/ChatView.tsx
import {
  Box,
  Paper,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  useTheme,
} from '@mui/material';
import { useEffect, useRef, useCallback } from 'react';
import { useChat } from '../../context/ChatContext';
import { chatApi } from '../../api/chatApi';
import { LoadingOverlay } from '../LoadingOverlay';
import { MessageInput } from './MessageInput';
import MessageList from '../ChatInterface/MessageList';
import { useChatHistory } from '../../hooks/useChatHistory';




export const ChatView = () => {
  const { messages, loadingHistory } = useChat();

  const listRef = useRef<HTMLUListElement>(null);
  const { sentinelRef } = useChatHistory(listRef.current);

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      {/* <Paper elevation={1} sx={{ p: 2 }}>
        <Typography variant="h6">{selectedChat.title || 'Untitled chat'}</Typography>
      </Paper> */}

      {/* Message list */}
      <MessageList messages={messages} loading={false} />

      {/* Input area */}
      <MessageInput />

      {/* Global overlay while we fetch the whole history */}
    </Box>
  );
};
