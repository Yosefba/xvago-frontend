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
import { useChat } from '../context/ChatContext';
import { chatApi } from '../api/chatApi';
import { LoadingOverlay } from './LoadingOverlay';
import { MessageInput } from './MessageInput';
import MessageList from './ChatInterface/MessageList';

export const ChatView = () => {
  const {
    selectedChat,
    messages,
    setLoadingHistory,
    loadingHistory,
    prependMessages,
    resetMessages,
    appendMessages,
  } = useChat();

  const theme = useTheme();
  const listRef = useRef<HTMLUListElement>(null);
  const pageRef = useRef(1); // pagination cursor (starts at 1)
  const LIMIT = 30; // per‑page message count

  // ---------- Load full history once chat changes ----------
  useEffect(() => {
    if (!selectedChat) {
      resetMessages();
      return;
    }

    const load = async () => {
      setLoadingHistory(true);
      try {
        // First obtain the whole history (fast for short chats)
        const history = await chatApi.getHistory(selectedChat.id);
        console.log(history)
        // resetMessages();
        // We want newest at bottom → reverse order for display
        const sorted = [...history].sort(
          (a, b) => new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime(),
        );
        // Clear pagination state
        pageRef.current = 1;
        // Append initial batch
        appendMessages(sorted);
        // Scroll to bottom when first loaded
        setTimeout(() => {
          listRef.current?.scrollTo({
            top: listRef.current.scrollHeight,
            behavior: 'smooth',
          });
        }, 0);
      } catch (e) {
        console.error('Failed to load chat history', e);
      } finally {
        setLoadingHistory(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChat?.id]); // only when the id changes

  // ---------- Infinite‑scroll upward for older pages ----------
  const loadOlder = useCallback(async () => {
    if (!selectedChat) return;
    const nextPage = pageRef.current + LIMIT;
    const older = await chatApi.getMessagesPage(
      selectedChat.id,
      nextPage,
      LIMIT,
    );
    console.log(older)
    if (older.length) {
      // prepend keeps scroll position stable
      prependMessages(
        older.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
      );
      pageRef.current = nextPage;
    }
  }, [selectedChat, prependMessages]);

  // IntersectionObserver will watch a sentinel element placed at the top
  useEffect(() => {
    const sentinel = document.getElementById('top-sentinel');
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadOlder();
        }
      },
      { root: listRef.current, threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadOlder, messages]);

  // ---------- Render ----------
//   if (!selectedChat) {
//     return (
//       <Box
//         sx={{
//           flex: 1,
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           color: theme.palette.text.secondary,
//         }}
//       >
//         <Typography variant="h5">Select a chat to start</Typography>
//       </Box>
//     );
//   }

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      {/* <Paper elevation={1} sx={{ p: 2 }}>
        <Typography variant="h6">{selectedChat.title || 'Untitled chat'}</Typography>
      </Paper> */}

      {/* Message list */}
      <MessageList messages={messages} loading={false}/>

      <Divider />

      {/* Input area */}
      <MessageInput chatId={selectedChat?.id} />
        
      {/* Global overlay while we fetch the whole history */}
      <LoadingOverlay open={loadingHistory} />
    </Box>
  );
};
