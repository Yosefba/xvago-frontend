import {
  Box,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Tooltip,
  Typography,
  useTheme,
  alpha,
  Snackbar,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Chat as ChatIcon,
  MoreVert,
  Edit as RenameIcon,
  PushPinOutlined as UnpinIcon,
  PushPin as PinIcon,
} from '@mui/icons-material';
import { useMemo, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { TbMessageCirclePlus } from 'react-icons/tb';
import { Chat } from '../../types/chat';

interface ChatListProps {
  /** When `false` the sidebar collapses – only the avatar & title stay visible. */
  isExpanded: boolean;
  /** Callback when a chat is selected */
  onChatSelect?: () => void;
}

export const ChatList: React.FC<ChatListProps> = ({ isExpanded, onChatSelect }) => {
  const theme = useTheme();

  const { chats, selectedChat, selectChat, deselectChat, pinChat, deleteChat, renameChat } = useChat();

  const [error, setError] = useState<string | null>(null);
  const [showErrorSnack, setShowErrorSnack] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
    chatId: string;
  } | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [chatToRename, setChatToRename] = useState<string | null>(null);
  const [newChatTitle, setNewChatTitle] = useState('');

  const { pinnedChats, unpinnedChats } = useMemo(() => {
    const pinned = chats
      .filter(c => c.isPinned)
      .toSorted((c1, c2) => new Date(c2.finishedAt).getTime() - new Date(c1.finishedAt).getTime());
    const unpinned = chats
      .filter(c => !c.isPinned)
      .toSorted((c1, c2) => new Date(c2.finishedAt).getTime() - new Date(c1.finishedAt).getTime());
    return { pinnedChats: pinned, unpinnedChats: unpinned };
  }, [chats]);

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

  const handleDeleteChat = (chatId: string) => {
    handleCloseContextMenu();
    setChatToDelete(chatId);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!chatToDelete) return;

    try {
      await deleteChat(chatToDelete);
      setDeleteConfirmOpen(false);
      setChatToDelete(null);
    } catch (err) {
      console.error('Failed to delete chat', err);
      setError('Failed to delete chat.');
      setShowErrorSnack(true);
    }
  };

  const handleRenameChat = (chatId: string) => {
    handleCloseContextMenu();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      setChatToRename(chatId);
      setNewChatTitle(chat.title);
      setRenameDialogOpen(true);
    }
  };

  const confirmRename = async () => {
    if (!chatToRename || !newChatTitle.trim()) return;

    try {
      await renameChat(chatToRename, newChatTitle.trim());
      setRenameDialogOpen(false);
      setChatToRename(null);
      setNewChatTitle('');
    } catch (err) {
      console.error('Failed to rename chat', err);
      setError('Failed to rename chat.');
      setShowErrorSnack(true);
    }
  };

  const handlePinChat = async (chatId: string) => {
    handleCloseContextMenu();
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;

    const newPinStatus = !chat.isPinned;

    try {
      await pinChat(chatId, newPinStatus);
    } catch (err) {
      console.error('Failed to pin/unpin chat', err);
      setError(`Failed to ${newPinStatus ? 'pin' : 'unpin'} chat.`);
      setShowErrorSnack(true);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderChatRow = (chat: Chat) => {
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
          marginY: 0.25,
          px: 1,
          py: 0.5,
          backgroundColor: isSelected ? alpha(theme.palette.primary.main, 0.08) : 'transparent',

          '&:hover': {
            backgroundColor: alpha(theme.palette.action.hover, isSelected ? 0.12 : 0.04),
            color: theme.palette.text.primary,
            '& .chat-menu-button': {
              opacity: 1,
            },
            '& .MuiListItemText-primary': {
              color: theme.palette.text.primary,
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
              variant: 'subtitle2',
              fontWeight: 430,
              fontSize: '.875rem',
              color: 'text.secondary',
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

    return chatRow;
  };

  /* -------------------------------------------------------------
   *  Main markup
   * ------------------------------------------------------------- */
  return (
    <Paper
      sx={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme.palette.background.default,
        borderRadius: 0,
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
          backgroundColor: theme.palette.background.default,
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
      <List
        className="scrollable hidden-bar"
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          px: 1,
          py: 0.5,
        }}
      >
        {chats?.length ? (
          <>
            {/* Pinned section */}
            {pinnedChats.length > 0 && (
              <Box
                sx={{
                  opacity: 0,
                  transform: 'translateY(-4px)',
                  animation: 'fadeInSlide 0.3s ease-out forwards',
                  '@keyframes fadeInSlide': {
                    to: {
                      opacity: 1,
                      transform: 'translateY(0)',
                    },
                  },
                }}
              >
                {isExpanded && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      px: 1.5,
                      pt: 0.5,
                      pb: 0.5,
                      color: theme.palette.text.secondary,
                      fontWeight: 500,
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Pinned
                  </Typography>
                )}
                {pinnedChats.map(c => renderChatRow(c))}
              </Box>
            )}

            {/* Divider between sections */}
            {pinnedChats.length > 0 && unpinnedChats.length > 0 && (
              <Divider
                sx={{
                  my: 1,
                  opacity: 0.5,
                }}
              />
            )}

            {/* Unpinned section */}
            {unpinnedChats.length > 0 && (
              <Box
                sx={{
                  opacity: 0,
                  transform: 'translateY(-4px)',
                  animation: 'fadeInSlide 0.3s ease-out 0.05s forwards',
                  '@keyframes fadeInSlide': {
                    to: {
                      opacity: 1,
                      transform: 'translateY(0)',
                    },
                  },
                }}
              >
                {isExpanded && pinnedChats.length > 0 && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      px: 1.5,
                      pt: 0.5,
                      pb: 0.5,
                      color: theme.palette.text.secondary,
                      fontWeight: 500,
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    All Chats
                  </Typography>
                )}
                {unpinnedChats.map(c => renderChatRow(c))}
              </Box>
            )}
          </>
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
            {chats.find(c => c.id === contextMenu?.chatId)?.isPinned ? <UnpinIcon fontSize="small" /> : <PinIcon fontSize="small" />}
          </ListItemIcon>
          <Typography variant="body2">{chats.find(c => c.id === contextMenu?.chatId)?.isPinned ? 'Unpin' : 'Pin'}</Typography>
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

      {/* -------------------------------------------------
       *   Delete confirmation dialog
       * ------------------------------------------------- */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Delete chat?</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this chat? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* -------------------------------------------------
       *   Rename dialog
       * ------------------------------------------------- */}
      <Dialog open={renameDialogOpen} onClose={() => setRenameDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rename chat</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Chat title"
            type="text"
            fullWidth
            value={newChatTitle}
            onChange={e => setNewChatTitle(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && newChatTitle.trim()) {
                confirmRename();
              }
            }}
            inputProps={{
              maxLength: 200,
            }}
            helperText={`${newChatTitle.length}/200 characters`}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmRename} variant="contained" disabled={!newChatTitle.trim()}>
            Rename
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
