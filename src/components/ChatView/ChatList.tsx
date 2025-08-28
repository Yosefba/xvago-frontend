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
  CircularProgress,
  Chip,
  Skeleton,
  Tooltip,
  IconButton,
  styled,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { chatApi } from '../../api/chatApi';
import { useChat } from '../../context/ChatContext';
import { LoadingOverlay } from '../LoadingOverlay';
import { Add } from '@mui/icons-material';
import { DeleteIcon } from 'lucide-react';

const ChatListItem = styled(ListItemButton)(({ theme }) => ({
  borderRadius: theme.shape.borderRadius,
  margin: theme.spacing(0.5, 1),
  '&.Mui-selected': {
    backgroundColor: theme.palette.action.selected,
    '&:hover': {
      backgroundColor: theme.palette.action.selected,
    },
  },
}));
export const ChatList = () => {
  const { chats, setChats, selectedChat, selectChat, deselectChat } = useChat();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load chats on mount
  useEffect(() => {
    const loadChats = async () => {
      try {
        setLoading(true);
        const userChats = await chatApi.listUserChats();
        setChats(userChats);
      } catch (err) {
        console.error('Failed to load chats', err);
        setError('Failed to load chats. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadChats();
  }, []);

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
    //   await deleteChat(chatId);
    } catch (err) {
      console.error('Failed to delete chat', err);
      setError('Failed to delete chat.');
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Paper
      elevation={0}
      sx={{
        height: '100vh',
        overflowY: 'auto',
        borderRight: (t) => `1px solid ${t.palette.divider}`,
        backgroundColor: (t) => t.palette.background.default,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 2,
        }}
      >
        <Typography variant="h6" color="textPrimary" fontWeight={600}>
          Chats
        </Typography>
        <Tooltip title="New chat">
          <IconButton
            onClick={deselectChat}
            size="small"
            sx={{
              backgroundColor: (t) => t.palette.primary.main,
              color: (t) => t.palette.primary.contrastText,
              '&:hover': {
                backgroundColor: (t) => t.palette.primary.dark,
              },
            }}
          >
            <Add fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Divider />

      <List disablePadding sx={{ p: 1 }}>
        {chats?.map((chat) => (
          <ChatListItem
            key={chat.id}
            selected={selectedChat?.id === chat.id}
            onClick={() => selectChat(chat)}
          >
            <ListItemAvatar>
              <Avatar
                sx={{
                  bgcolor: (t) =>
                    selectedChat?.id === chat.id
                      ? t.palette.primary.main
                      : t.palette.action.selected,
                  color: (t) =>
                    selectedChat?.id === chat.id
                      ? t.palette.primary.contrastText
                      : t.palette.text.primary,
                }}
              >
                {chat.title?.[0]?.toUpperCase() ?? '💬'}
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={chat.title || 'Untitled chat'}
              primaryTypographyProps={{
                fontWeight: selectedChat?.id === chat.id ? 600 : 'normal',
                noWrap: true,
              }}
              secondary={formatDate(chat?.messages?.at(-1)?.createdAt)}
              secondaryTypographyProps={{
                variant: 'caption',
                color: 'text.secondary',
              }}
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            />
            {selectedChat?.id === chat.id && (
              <Tooltip title="Delete chat">
                <IconButton
                  edge="end"
                  onClick={(e) => handleDeleteChat(chat.id, e)}
                  size="small"
                  sx={{
                    color: (t) => t.palette.error.main,
                    '&:hover': {
                      backgroundColor: (t) => t.palette.error.light,
                    },
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </ChatListItem>
        ))}
      </List>

      {/* Loading and error states */}
      <LoadingOverlay open={loading} />
      {error && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 16,
            left: 16,
            backgroundColor: (t) => t.palette.error.main,
            color: (t) => t.palette.error.contrastText,
            p: 1.5,
            borderRadius: 1,
          }}
        >
          <Typography variant="body2">{error}</Typography>
        </Box>
      )}
    </Paper>
  );
};