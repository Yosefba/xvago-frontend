// src/components/ChatList.tsx
import {
  List,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Divider,
  Paper,
  Box,
  Typography,
} from '@mui/material';
import { useEffect } from 'react';
import { chatApi } from '../api/chatApi';
import { useChat } from '../context/ChatContext';
import { LoadingOverlay } from './LoadingOverlay';

export const ChatList = () => {
  const {
    chats,
    setChats,
    selectedChat,
    selectChat,
    deselectChat,
  } = useChat();

  // Load once on mount
  useEffect(() => {
    chatApi
      .listUserChats()
      .then((e) => setChats(e))
      .catch((e) => console.error('Failed to load chats', e));
  }, [setChats]);

  return (
    <Paper
      elevation={2}
      sx={{
        height: '100vh',
        overflowY: 'auto',
        borderRight: (t) => `1px solid ${t.palette.divider}`,
      }}
    >
      <Box p={2}>
        <Typography variant="h6" color="textPrimary">
          Your chats
        </Typography>
      </Box>

      <Divider />

      <List disablePadding>
        {chats?.map((chat) => (
          <ListItemButton
            key={chat.id}
            selected={selectedChat?.id === chat.id}
            onClick={() => selectChat(chat)}
          >
            <ListItemAvatar>
              <Avatar>{chat.title?.[0] ?? '💬'}</Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={chat.title || 'Untitled chat'}
              secondary={new Date(chat.updatedAt).toLocaleString()}
            />
          </ListItemButton>
        ))}

        {/* Click outside list to close chat view */}
        {selectedChat && (
          <ListItemButton onClick={deselectChat}>
            <ListItemText
              primary="← Back to chat list"
              sx={{ fontStyle: 'italic' }}
            />
          </ListItemButton>
        )}
      </List>

      {/* Global “loading chats” overlay – shows until list is filled */}
      <LoadingOverlay open={chats.length === 0} />
    </Paper>
  );
};
