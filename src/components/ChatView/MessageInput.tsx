// src/components/MessageInput.tsx
import { TextField, IconButton, Container, InputAdornment } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import PauseIcon from '@mui/icons-material/Pause';
import { useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { chatApi } from '../../api/chatApi';
import { useChat } from '../../context/ChatContext';
import { MessageStatus } from '../../types/chat';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

/**
 * Handles three scenarios:
 *   1️⃣ chatId already exists → stream the message into that chat.
 *   2️⃣ chatId is undefined → create a new chat first, then stream.
 *   3️⃣ Optimistically display the user message and a live‑updating assistant placeholder.
 */
export const MessageInput: React.FC = () => {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const navigate = useNavigate();
  const { chatId, selectChat, setChats, appendMessages, patchMessage, resetMessages, chats, messages, setIsFresh } = useChat();

  /** --------------------------------------------------------------
   *  Helper – creates a brand‑new chat, updates the global store and
   *  navigates the UI. Returns the newly‑created chat id.
   * -------------------------------------------------------------- */
  const createAndSelectChat = useCallback(async (): Promise<string> => {
    const newChat = await chatApi.createChat();
    setChats([...chats, newChat]); // add to the list
    selectChat(newChat); // this also clears the old message list
    navigate(`/chats/${newChat.id}`);
    return newChat.id;
  }, [setChats, selectChat, navigate]);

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
  }, [text, chatId, createAndSelectChat, appendMessages, patchMessage, resetMessages, chats, setChats]);

  /** --------------------------------------------------------------
   *  Press Enter (without Shift) → send
   * -------------------------------------------------------------- */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <Container
      maxWidth="md"
      sx={{
        position: 'sticky',
        bottom: 20,
        height: 'calc(120px)', // TextField height + bottom offset
      }}
    >
      <AnimatePresence>
        <motion.div
          animate={{
            y: !chatId ? '-35vh' : 0,
          }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        >
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Message Xvago"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sending}
            InputProps={{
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
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                boxShadow: '0 12px 36px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.05)',
                backgroundColor: theme => theme.palette.background.paper,
                height: 120,
                '& fieldset': {
                  borderColor: 'rgba(0, 0, 0, 0.12)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 0, 0, 0.12)',
                },
                '&.Mui-focused fieldset': { borderColor: 'rgba(0, 0, 0, 0.12)', borderWidth: '1px' },
              },
              '& .MuiInputBase-input': {
                color: 'text.secondary',
                fontSize: '0.95rem',
              },
            }}
          />
        </motion.div>
      </AnimatePresence>
    </Container>
  );
};
