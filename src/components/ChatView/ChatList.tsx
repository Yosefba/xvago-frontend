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
} from '@mui/material';
import { Add, Delete as DeleteIcon, Chat as ChatIcon } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { chatApi } from '../../api/chatApi';
import { useNavigate } from 'react-router-dom';
import { TbMessageCirclePlus } from 'react-icons/tb';

interface ChatListProps {
    /** When `false` the sidebar collapses – only the avatar & title stay visible. */
    isExpanded: boolean;
}

/**
 * A muted‑look chat list with skeletons while loading.
 */
export const ChatList: React.FC<ChatListProps> = ({ isExpanded }) => {
    const theme = useTheme();

    const { chats, setChats, selectedChat, selectChat, deselectChat, chatId } = useChat();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showErrorSnack, setShowErrorSnack] = useState(false);
    const navigate = useNavigate();
    /* -------------------------------------------------------------
     *  Load chats once on mount
     * ------------------------------------------------------------- */
    useEffect(() => {
        const loadChats = async () => {
            try {
                setLoading(true);
                const userChats = await chatApi.listUserChats();
                setChats(userChats);
                if (!userChats.find(c => c.id === chatId)) navigate('/');
            } catch (err) {
                console.error('Failed to load chats', err);
                setError('Failed to load chats. Please try again.');
                setShowErrorSnack(true);
            } finally {
                setLoading(false);
            }
        };
        loadChats();
    }, [setChats]);

    /* -------------------------------------------------------------
     *  Delete a chat (placeholder – plug in your API)
     * ------------------------------------------------------------- */
    const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
        e.stopPropagation(); // keep the ListItemButton click from firing
        try {
            // await chatApi.deleteChat(chatId);
        } catch (err) {
            console.error('Failed to delete chat', err);
            setError('Failed to delete chat.');
            setShowErrorSnack(true);
        }
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderChatRow = (chat: any, index: number) => {
        const isSelected = selectedChat?.id === chat?.id;
        const chatRow = (
            <ListItemButton
                key={chat?.id}
                selected={isSelected}
                onClick={() => selectChat(chat)}
                sx={{
                    borderRadius: 1,
                    marginY: 0.5,
                    px: 1.1,
                    py: 0.75,
                    backgroundColor: isSelected ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                    '&:hover': {
                        backgroundColor: alpha(theme.palette.action.hover, isSelected ? 0.12 : 0.04),
                    },
                    '&:focus-visible': {
                        outline: `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: '2px',
                    },
                }}
                aria-selected={isSelected}
            >
                {/* Avatar ---------------------------------------------------- */}
                <ListItemAvatar sx={{ minWidth: 0, mr: 1.5 }}>
                    <Avatar
                        variant="rounded"
                        sx={{
                            bgcolor: isSelected ? theme.palette.primary.main : theme.palette.grey[300],
                            color: isSelected ? theme.palette.primary.contrastText : theme.palette.text.primary,
                            width: 36,
                            height: 36,
                            fontSize: '1rem',
                        }}
                    >
                        {chat?.title?.[0]?.toUpperCase() ?? '💬'}
                    </Avatar>
                </ListItemAvatar>

                {/* Text ------------------------------------------------------ */}
                <ListItemText
                    primary={chat?.title || 'Untitled chat'}
                    primaryTypographyProps={{
                        fontWeight: isSelected ? 600 : 400,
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

                {/* Delete icon – only visible when the list is expanded *and* the item is selected */}
                {isExpanded && isSelected && (
                    <Tooltip title="Delete chat">
                        <IconButton
                            edge="end"
                            size="small"
                            onClick={e => handleDeleteChat(chat?.id, e)}
                            sx={{
                                color: theme.palette.error.main,
                                '&:hover': {
                                    backgroundColor: alpha(theme.palette.error.light, 0.12),
                                },
                            }}
                        >
                            <DeleteIcon fontSize="small" />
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

            {/* -------------------------------------------------
             *   Chat list – real rows or skeletons
             * ------------------------------------------------- */}
            <List
                disablePadding
                sx={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    px: 1,
                    py: 0.5,
                }}
            >
                {/* Show skeletons while we are waiting for the API */}
                {loading ? (
                    Array.from({ length: 5 }).map((_, i) => renderChatRow(null, i))
                ) : chats?.length ? (
                    chats.map(c => renderChatRow(c, 0))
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
             *   Modal spinner (fallback for very long loads)
             * ------------------------------------------------- */}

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
        </Paper>
    );
};
