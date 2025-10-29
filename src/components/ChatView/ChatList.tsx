import {
  Avatar,
  Box,
  Divider,
  IconButton,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Paper,
  Tooltip,
  Typography,
  Skeleton,
  useTheme,
  alpha,
  Snackbar,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
} from '@mui/material';
import { Delete as DeleteIcon, Chat as ChatIcon, MoreVert, Edit as RenameIcon, PushPin as PinIcon } from '@mui/icons-material';
import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { chatApi } from '../../api/chatApi';
import { useNavigate } from 'react-router-dom';
import { TbMessageCirclePlus } from 'react-icons/tb';
import { Chat } from '../../types/chat';
import { useAuth } from '../../auth/authContext';

interface ChatListProps {
  /** When `false` the sidebar collapses – only the avatar & title stay visible. */
  isExpanded: boolean;
  /** Callback when a chat is selected */
  onChatSelect?: () => void;
}

export const ChatList: React.FC<ChatListProps> = ({ isExpanded, onChatSelect }) => {
  const theme = useTheme();

  const { chats, setChats, selectedChat, selectChat, deselectChat, chatId } = useChat();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorSnack, setShowErrorSnack] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
    chatId: string;
  } | null>(null);
  const navigate = useNavigate();
  const sortedChats = useMemo(() => {
    console.log('resorting', chats);
    return chats.toSorted((c1, c2) => new Date(c2.finishedAt).getTime() - new Date(c1.finishedAt).getTime());
  }, [chats]);
  /* -------------------------------------------------------------
   *  Load chats when user logs in
   * ------------------------------------------------------------- */
  const loadedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      // Reset when user logs out
      loadedUserIdRef.current = null;
      return;
    }

    // Skip if we already loaded chats for this user
    if (loadedUserIdRef.current === user.id) return;

    const loadChats = async () => {
      try {
        setLoading(true);
        const userChats = await chatApi.listUserChats();
        setChats(userChats);
        if (!userChats.find(c => c.id === chatId)) navigate('/');
        loadedUserIdRef.current = user.id;
      } catch (err) {
        console.error('Failed to load chats', err);
        setError('Failed to load chats. Please try again.');
        setShowErrorSnack(true);
      } finally {
        setLoading(false);
      }
    };
    loadChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]); // Only depend on user ID to prevent unnecessary re-runs

  /* -------------------------------------------------------------
   *  Context menu handlers
   * ------------------------------------------------------------- */
  const handleContextMenu = (event: React.MouseEvent, chatId: string) => {
    event.preventDefault();
    event.stopPropagation();
    setContextMenu(
      contextMenu === null
        ? {
            mouseX: event.clientX + 2,
            mouseY: event.clientY - 6,
            chatId,
          }
        : null,
    );
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };

  const handleDeleteChat = async (chatId: string) => {
    handleCloseContextMenu();
    try {
      // TODO: Implement delete functionality
      // await chatApi.deleteChat(chatId);
      console.log('Delete chat:', chatId);
    } catch (err) {
      console.error('Failed to delete chat', err);
      setError('Failed to delete chat.');
      setShowErrorSnack(true);
    }
  };

  const handleRenameChat = (chatId: string) => {
    handleCloseContextMenu();
    // TODO: Implement rename functionality
    console.log('Rename chat:', chatId);
  };

  const handlePinChat = (chatId: string) => {
    handleCloseContextMenu();
    // TODO: Implement pin functionality
    console.log('Pin chat:', chatId);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderChatRow = (chat: Chat, index: number) => {
    const isSelected = selectedChat?.id === chat?.id;
    const chatRow = (
      <ListItemButton
        key={chat?.id}
        selected={isSelected}
        onClick={() => {
          selectChat(chat);
          onChatSelect?.();
        }}
        onContextMenu={e => handleContextMenu(e, chat?.id)}
        sx={{
          borderRadius: 1.5,
          marginY: 0.5,
          px: 1.1,
          py: 0.75,
          backgroundColor: isSelected ? alpha(theme.palette.primary.main, 0.08) : 'transparent',

          '&:hover': {
            backgroundColor: alpha(theme.palette.action.hover, isSelected ? 0.12 : 0.04),
            '& .chat-menu-button': {
              opacity: 1,
            },
          },
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '2px',
          },
        }}
        aria-selected={isSelected}
      >
        {/* Text ------------------------------------------------------ */}
        <ListItemText
          primary={chat?.title || 'Untitled chat'}
          secondary={formatDate(chat?.finishedAt)}
          slotProps={{
            primary: {
              noWrap: true,
              variant: 'body2',
              fontWeight: 450,
              color: isSelected ? 'primary' : 'text.primary',
            },
            secondary: {
              variant: 'caption',
              color: 'text.secondary',
            },
          }}
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        />

        {/* Context menu icon – visible on hover or when selected */}
        {isExpanded && (
          <Tooltip title="More options">
            <IconButton
              className="chat-menu-button"
              edge="end"
              size="small"
              onClick={e => handleContextMenu(e, chat?.id)}
              sx={{
                opacity: isSelected ? 1 : 0,
                transition: 'opacity 0.2s',
                color: theme.palette.text.secondary,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.action.hover, 0.08),
                },
              }}
            >
              <MoreVert fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </ListItemButton>
    );

    // -----------------------------------------------------------------
    //   UI for a *skeleton* row – only used while `loading`
    // -----------------------------------------------------------------
    const skeletonRow = (
      <ListItemButton
        key={`skeleton-${index}`}
        disabled
        sx={{
          borderRadius: 1,
          marginY: 0.5,
          px: 1.5,
          py: 0.75,
          cursor: 'default',
        }}
      >
        <Skeleton variant="circular" width={36} height={36} sx={{ mr: 1.5 }} />
        <Box sx={{ flex: 1 }}>
          <Skeleton width={isExpanded ? '60%' : '30%'} height={12} />
          {isExpanded && <Skeleton width="40%" height={10} sx={{ mt: 0.5 }} />}
        </Box>
        {isExpanded && <Skeleton variant="circular" width={24} height={24} />}
      </ListItemButton>
    );

    return loading ? skeletonRow : chatRow;
  };

  /* -------------------------------------------------------------
   *  Main markup
   * ------------------------------------------------------------- */
  return (
    <Paper
      elevation={0}
      sx={{
        height: '100vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme.palette.background.default,
      }}
    >
      {/* -------------------------------------------------
       *   Header – title + New‑chat button
       * ------------------------------------------------- */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isExpanded ? 'space-between' : 'flex-end',
          p: 2,
        }}
      >
        <Button
          onClick={deselectChat}
          sx={{
            boxShadow: '0 2px 4px 0 rgba(0,0,0,.05)',
            height: 40,
            border: '1px solid', // Subtle border for definition
            borderColor: 'divider', // Uses theme’s divider color
            transition: 'all 0.2s ease-in-out',
            width: '100%',
          }}
        >
          <Typography variant="body2" fontWeight={600} color="textPrimary" sx={{ display: 'flex', gap: 0.5 }}>
            <TbMessageCirclePlus size={20} />
            New chat
          </Typography>
        </Button>
      </Box>
      <Divider />
      <List
        className="scrollable hidden-bar"
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          px: 1,
          py: 0.5,
        }}
      >
        {/* Show skeletons while we are waiting for the API */}
        {loading ? (
          Array.from({ length: 20 }).map((_, i) => renderChatRow(null as any, i))
        ) : chats?.length ? (
          sortedChats.map(c => renderChatRow(c, 0))
        ) : (
          // Empty state -------------------------------------------------
          <Box
            sx={{
              mt: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              color: theme.palette.text.disabled,
            }}
          >
            <ChatIcon fontSize="large" sx={{ mb: 1 }} />
            <Typography variant="body2">{isExpanded ? 'No chats yet – start one!' : 'No chats'}</Typography>
          </Box>
        )}
      </List>

      {/* -------------------------------------------------
       *   Error snackbar – disappears after 4 s
       * ------------------------------------------------- */}
      <Snackbar
        open={showErrorSnack}
        onClose={() => setShowErrorSnack(false)}
        autoHideDuration={4000}
        message={error}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            bgcolor: theme.palette.error.main,
            color: theme.palette.error.contrastText,
          },
        }}
      />

      {/* -------------------------------------------------
       *   Context menu for chat actions
       * ------------------------------------------------- */}
      <Menu
        open={contextMenu !== null}
        onClose={handleCloseContextMenu}
        anchorReference="anchorPosition"
        anchorPosition={contextMenu !== null ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined}
        slotProps={{
          paper: {
            sx: {
              minWidth: 160,
            },
          },
        }}
      >
        <MenuItem onClick={() => contextMenu && handleRenameChat(contextMenu.chatId)}>
          <ListItemIcon>
            <RenameIcon fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Rename</Typography>
        </MenuItem>
        <MenuItem onClick={() => contextMenu && handlePinChat(contextMenu.chatId)}>
          <ListItemIcon>
            <PinIcon fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Pin</Typography>
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => contextMenu && handleDeleteChat(contextMenu.chatId)}
          sx={{
            color: theme.palette.error.main,
          }}
        >
          <ListItemIcon>
            <DeleteIcon fontSize="small" sx={{ color: theme.palette.error.main }} />
          </ListItemIcon>
          <Typography variant="body2">Delete</Typography>
        </MenuItem>
      </Menu>
    </Paper>
  );
};
