// src/components/MessageInput.tsx
import { TextField, IconButton, Box, InputAdornment } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import PauseIcon from '@mui/icons-material/Pause';
import { useState, useCallback, useRef, memo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { chatApi } from '../../api/chatApi';
import { useChat } from '../../context/ChatContext';
import { MessageStatus } from '../../types/chat';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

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
   *  Main "send" flow – optimistic UI + streaming assistant
   * -------------------------------------------------------------- */
  const handleSend = useCallback(async () => {
    if (!text.trim()) return;
    setSending(true);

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
  }, [text, chatId, createAndSelectChat, appendMessages, patchMessage, chats, setChats, setIsFresh]);

  /** --------------------------------------------------------------
   *  Press Enter (without Shift) → send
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
                    color="primary"
                    onClick={sending ? handlePause : handleSend}
                    disabled={!sending && !text.trim()}
                    size="large"
                    aria-label={sending ? 'Pause stream' : 'Send message'}
                  >
                    {sending ? <PauseIcon /> : <SendIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 4,
              boxShadow: '0 12px 36px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.05)',
              backgroundColor: theme => theme.palette.background.paper,
              minHeight: { xs: 56, sm: 80, md: 120 },
              alignItems: 'flex-start',
              '& fieldset': {
                borderColor: 'rgba(0, 0, 0, 0.12)',
              },
              '&:hover fieldset': {
                borderColor: 'rgba(0, 0, 0, 0.23)',
              },
              '&.Mui-focused fieldset': {
                borderColor: 'primary.main',
                borderWidth: '2px',
              },
              '&.Mui-disabled': {
                backgroundColor: 'action.disabledBackground',
              },
            },
            '& .MuiInputBase-input': {
              color: 'text.primary',
              fontSize: { xs: '0.9rem', sm: '0.95rem', md: '1rem' },
              lineHeight: 1.5,
              py: { xs: 1.5, sm: 2, md: 2.5 },
            },
            '& .MuiInputAdornment-root': {
              alignSelf: 'flex-end',
              mb: { xs: 0.5, sm: 1, md: 1.5 },
            },
          }}
        />
      </Box>
    </Box>
  );
});

MessageInput.displayName = 'MessageInput';
