// src/components/MessageInput.tsx
import { TextField, IconButton, Box, InputAdornment, Chip } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import PauseIcon from '@mui/icons-material/Pause';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import PsychologyIcon from '@mui/icons-material/Psychology';
import SearchIcon from '@mui/icons-material/Search';
import { useState, useCallback, useRef, memo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { chatApi } from '../../api/chatApi';
import { useChat } from '../../context/ChatContext';
import { MessageStatus } from '../../types/chat';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CornerUpRight, Forward } from 'lucide-react';
import { useAutocomplete } from '../../hooks/useAutocomplete';

/**
 * MessageInput Component
 *
 * Handles message input with the following features:
 * - Creates new chats or streams to existing ones
 * - Optimistic UI updates
 * - Stream cancellation support
 * - Smooth transition from center to bottom based on message presence
 * - Fully responsive design
 *
 * @param hasMessages - Whether there are messages in the current chat
 */
export const MessageInput: React.FC = memo(() => {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const navigate = useNavigate();
  const { chatId, setChats, appendMessages, patchMessage, chats, setIsFresh } = useChat();

  // Autocomplete hook with debouncing
  const { suggestions, isLoading: autoLoading, clearSuggestions } = useAutocomplete(text);

  /** --------------------------------------------------------------
   *  Helper – creates a brand‑new chat, updates the global store and
   *  navigates the UI. Returns the newly‑created chat id.
   * -------------------------------------------------------------- */
  const createAndSelectChat = useCallback(async (): Promise<string> => {
    const newChat = await chatApi.createChat();
    setChats(prev => [...prev, newChat]); // add to the list
    navigate(`/chats/${newChat.id}`);
    return newChat.id;
  }, [setChats, navigate]);

  /** --------------------------------------------------------------
   *  Pause/Cancel the current stream
   * -------------------------------------------------------------- */
  const handlePause = useCallback(async () => {
    if (!chatId || !abortControllerRef.current) return;

    try {
      // Abort the fetch stream
      abortControllerRef.current.abort();

      // Call the cancel API endpoint
      await chatApi.cancelStream(chatId);

      setSending(false);
      abortControllerRef.current = null;
    } catch (e) {
      console.error('❌ Failed to pause stream', e);
    }
  }, [chatId]);

  /** --------------------------------------------------------------
   *  Handle suggestion click - autocomplete the text
   * -------------------------------------------------------------- */
  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      setText(suggestion);
      clearSuggestions();
    },
    [clearSuggestions],
  );

  /** --------------------------------------------------------------
   *  Main "send" flow – optimistic UI + streaming assistant
   * -------------------------------------------------------------- */
  const handleSend = useCallback(async () => {
    if (!text.trim()) return;
    setSending(true);
    clearSuggestions();

    // Create an AbortController for this stream
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // ----- 1️⃣ Resolve the target chat id ---------------------------------
    let targetChatId;
    let isNewChat = false;
    if (!chatId) {
      try {
        // If we are "outside" a chat page we must create one on‑the‑fly.
        targetChatId = await createAndSelectChat();
        isNewChat = true;
      } catch (e) {
        console.error('❌ Failed to create new chat', e);
        setSending(false);
        abortControllerRef.current = null;
        return;
      }
    }
    targetChatId = targetChatId || chatId!;
    setIsFresh(prev => new Set(prev).add(targetChatId));

    // ----- 2️⃣ Optimistically add the **user** message --------------------
    const userMessage = {
      id: uuidv4(),
      chatId: targetChatId,
      role: 'user' as const,
      content: text,
      createdAt: new Date().toISOString(),
      status: MessageStatus.COMPLETED,
    };
    appendMessages([userMessage]);
    setText('');

    // ----- 3️⃣ Insert a placeholder assistant message --------------------
    const assistantId = uuidv4();
    const placeholder = {
      id: assistantId,
      chatId: targetChatId,
      role: 'assistant' as const,
      content: '', // will be filled by the stream
      createdAt: new Date().toISOString(),
      status: MessageStatus.STREAMING,
    };
    appendMessages([placeholder]);

    // ----- 4️⃣ Stream the assistant reply --------------------------------
    let buffer = '';
    let hasReceivedContent = false;
    try {
      await chatApi.postMessageStream(
        targetChatId,
        userMessage.content,
        (chunk: string) => {
          // The API pushes a tiny chunk (e.g. a token)
          buffer += chunk;
          // Clear status indicator on first token
          if (!hasReceivedContent) {
            hasReceivedContent = true;
            patchMessage(assistantId, { content: buffer, streamStatus: undefined });
          } else {
            patchMessage(assistantId, { content: buffer });
          }
        },
        customData => appendMessages([customData]),
        title => setChats(prev => prev.map(c => (c.id === targetChatId ? { ...c, title } : c))),
        (status: string, message?: string) => {
          // Update status indicator (only if content hasn't started streaming yet)
          if (!hasReceivedContent) {
            patchMessage(assistantId, {
              streamStatus: {
                status: status as 'thinking' | 'searching' | 'analyzing' | 'processing',
                message,
              },
            });
          }
        },
        abortController.signal,
      );
    } catch (e) {
      console.error('❌ Streaming error', e);
    } finally {
      !isNewChat && setChats(chats.map(c => (c.id === targetChatId ? { ...c, finishedAt: new Date().toISOString() } : c)));
      setSending(false);
      abortControllerRef.current = null;
      setIsFresh(prev => new Set(prev).difference(new Set([targetChatId])));
    }
  }, [text, chatId, createAndSelectChat, appendMessages, patchMessage, chats, setChats, setIsFresh, clearSuggestions]);

  /** --------------------------------------------------------------
   *  Press Enter (without Shift) → send
   * -------------------------------------------------------------- */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        void handleSend();
      }
    },
    [handleSend],
  );

  return (
    <Box
      sx={{
        width: '100%',
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        alignItems: chatId ? 'flex-end' : 'center',
        flex: chatId ? '0 0 auto' : 1,
        px: { xs: 2, sm: 3, md: 4 },
        pb: chatId ? { xs: 2, sm: 2.5, md: 3 } : 0,
        pt: chatId ? { xs: 1, sm: 1.5, md: 2 } : 0,
      }}
    >
      <Box
        component={motion.div}
        layout
        transition={{
          type: 'spring',
          damping: 25,
          stiffness: 400,
          mass: 1,
        }}
        sx={{
          width: '100%',
          maxWidth: '768px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '28px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: theme => theme.palette.background.paper,
          border: '1px solid rgba(0, 0, 0, 0.08)',
          transition: 'border-color 0.2s ease',
          '&:hover': {
            borderColor: 'rgba(0, 0, 0, 0.15)',
          },
          '&:focus-within': {
            borderColor: 'rgba(0, 0, 0, 0.2)',
          },
        }}
      >
        <TextField
          fullWidth
          multiline
          maxRows={4}
          placeholder="Message Xvago"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={sending}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={sending ? handlePause : handleSend}
                    disabled={!sending && !text.trim()}
                    size="small"
                    aria-label={sending ? 'Pause stream' : 'Send message'}
                    sx={{
                      backgroundColor: sending || text.trim() ? 'primary.main' : 'action.disabledBackground',
                      color: 'white',
                      width: 32,
                      height: 32,
                      '&:hover': {
                        backgroundColor: sending || text.trim() ? 'primary.dark' : 'action.disabledBackground',
                      },
                      '&.Mui-disabled': {
                        backgroundColor: 'action.disabledBackground',
                        color: 'rgba(255, 255, 255, 1)',
                      },
                    }}
                  >
                    {sending ? <PauseIcon fontSize="small" /> : <Forward />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              minHeight: { xs: 56, sm: 56, md: 56 },
              alignItems: 'flex-start',
              paddingLeft: '20px',
              paddingRight: '12px',
              paddingTop: '12px',
              paddingBottom: '12px',
              '& fieldset': {
                border: 'none',
              },
              '&.Mui-disabled': {
                backgroundColor: 'action.disabledBackground',
              },
            },
            '& .MuiInputBase-input': {
              color: 'text.primary',
              fontSize: { xs: '0.9rem', sm: '0.95rem', md: '0.95rem' },
              lineHeight: 1.5,
              py: { xs: 1, sm: 1, md: 1 },
              px: 1,
              '&::placeholder': {
                color: 'text.disabled',
                opacity: 0.6,
              },
            },
            '& .MuiInputAdornment-root': {
              alignSelf: 'center',
              marginTop: '0 !important',
            },
          }}
        />

        {/* Autocomplete suggestions - inside border container */}
        <Box minHeight={40}>
          {suggestions.length > 0 && !sending && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 1,
                px: 1.5,
                pb: 1,
              }}
            >
              {suggestions.map((suggestion, index) => (
                <Chip
                  key={index}
                  label={suggestion}
                  size="small"
                  onClick={() => handleSuggestionClick(suggestion)}
                  sx={{
                    height: 32,
                    borderRadius: 2.5,
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    color: 'text.secondary',
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'primary.main',
                      color: 'white',
                      borderColor: 'primary.main',
                      transform: 'translateY(-1px)',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    },
                    '& .MuiChip-label': {
                      px: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    },
                  }}
                />
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
});

MessageInput.displayName = 'MessageInput';
