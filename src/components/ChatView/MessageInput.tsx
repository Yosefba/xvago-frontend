// src/components/MessageInput.tsx
import { IconButton, Box, Chip, Tooltip, Typography } from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import MicIcon from '@mui/icons-material/Mic';
import CloseIcon from '@mui/icons-material/Close';
import { useState, useCallback, useRef, memo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { chatApi } from '../../api/chatApi';
import { useChat } from '../../context/ChatContext';
import { MessageStatus } from '../../types/chat';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { useAutocomplete } from '../../hooks/useAutocomplete';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';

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

  // Voice recorder hook
  const {
    recordingState,
    startRecording,
    stopRecording,
    cancelRecording,
    recordingDuration,
    error: recordingError,
  } = useVoiceRecorder();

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

  /** --------------------------------------------------------------
   *  Send voice message – similar to handleSend but for audio
   * -------------------------------------------------------------- */
  const handleVoiceSend = useCallback(async (audioFile: File) => {
    setSending(true);

    // Create an AbortController for this stream
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // ----- 1️⃣ Resolve the target chat id ---------------------------------
    let targetChatId;
    let isNewChat = false;
    if (!chatId) {
      try {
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

    // ----- 2️⃣ Add placeholder for user message (will be updated with transcription)
    const userId = uuidv4();
    const userPlaceholder = {
      id: userId,
      chatId: targetChatId,
      role: 'user' as const,
      content: '',
      createdAt: new Date().toISOString(),
      status: MessageStatus.STREAMING,
      streamStatus: {
        status: 'processing' as const,
        message: 'Transcribing audio...',
      },
    };
    appendMessages([userPlaceholder]);

    // ----- 3️⃣ Insert a placeholder assistant message --------------------
    const assistantId = uuidv4();
    const assistantPlaceholder = {
      id: assistantId,
      chatId: targetChatId,
      role: 'assistant' as const,
      content: '',
      createdAt: new Date().toISOString(),
      status: MessageStatus.STREAMING,
    };
    appendMessages([assistantPlaceholder]);

    // ----- 4️⃣ Stream the response (transcription + AI reply) ------------
    let buffer = '';
    let hasReceivedContent = false;
    try {
      await chatApi.postVoiceMessageStream(
        targetChatId,
        audioFile,
        // Handle transcription (user's message)
        (transcription: string) => {
          patchMessage(userId, {
            content: transcription,
            status: MessageStatus.COMPLETED,
            streamStatus: undefined,
          });
        },
        // Handle AI response tokens
        (chunk: string) => {
          buffer += chunk;
          if (!hasReceivedContent) {
            hasReceivedContent = true;
            patchMessage(assistantId, { content: buffer, streamStatus: undefined });
          } else {
            patchMessage(assistantId, { content: buffer });
          }
        },
        // Handle custom data (hotel results, etc.)
        customData => appendMessages([customData]),
        // Handle title
        title => setChats(prev => prev.map(c => (c.id === targetChatId ? { ...c, title } : c))),
        // Handle status updates
        (status: string, message?: string) => {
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
      console.error('❌ Voice streaming error', e);
    } finally {
      !isNewChat && setChats(chats.map(c => (c.id === targetChatId ? { ...c, finishedAt: new Date().toISOString() } : c)));
      setSending(false);
      abortControllerRef.current = null;
      setIsFresh(prev => new Set(prev).difference(new Set([targetChatId])));
    }
  }, [chatId, createAndSelectChat, appendMessages, patchMessage, chats, setChats, setIsFresh]);

  /** --------------------------------------------------------------
   *  Handle voice recording button click
   * -------------------------------------------------------------- */
  const handleVoiceClick = useCallback(async () => {
    if (recordingState === 'recording') {
      // Stop recording and send
      const audioFile = await stopRecording();
      if (audioFile) {
        await handleVoiceSend(audioFile);
      }
    } else if (recordingState === 'idle') {
      // Start recording
      await startRecording();
    }
  }, [recordingState, stopRecording, startRecording, handleVoiceSend]);

  /** --------------------------------------------------------------
   *  Format recording duration (seconds to MM:SS)
   * -------------------------------------------------------------- */
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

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
        {/* Input Area */}
        <AnimatePresence mode="wait">
          {recordingState === 'recording' ? (
            <motion.div
              key="recording"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ width: '100%' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1.5,
                }}
              >
                {/* Cancel Button */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: 1,
                    opacity: 1,
                    transition: {
                      type: 'spring',
                      stiffness: 300,
                      damping: 25,
                      delay: 0.05,
                    },
                  }}
                >
                  <IconButton
                    onClick={cancelRecording}
                    size="small"
                    sx={{
                      p: 1.25,
                      borderRadius: '12px',
                      color: 'text.secondary',
                      transition: 'background-color 0.2s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.06)',
                      },
                    }}
                    aria-label="Cancel recording"
                  >
                    <CloseIcon sx={{ width: 20, height: 20 }} />
                  </IconButton>
                </motion.div>

                {/* Recording Waveform Indicator */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    paddingLeft: '8px',
                  }}
                >
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: [8, Math.random() * 24 + 8, 8],
                      }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.05,
                        ease: 'easeInOut',
                      }}
                      style={{
                        width: '4px',
                        height: 8,
                        backgroundColor: '#ef4444',
                        borderRadius: '9999px',
                      }}
                    />
                  ))}
                  <Typography
                    sx={{
                      ml: 1,
                      fontSize: '0.875rem',
                      color: 'text.secondary',
                      minWidth: 40,
                    }}
                  >
                    {formatDuration(recordingDuration)}
                  </Typography>
                </motion.div>

                {/* Send Button */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: 1,
                    opacity: 1,
                    transition: {
                      type: 'spring',
                      stiffness: 300,
                      damping: 25,
                      delay: 0.05,
                    },
                  }}
                >
                  <IconButton
                    onClick={handleVoiceClick}
                    size="small"
                    sx={{
                      p: 1.25,
                      borderRadius: '12px',
                      backgroundColor: 'rgba(0, 0, 0, 0.9)',
                      color: 'white',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        transform: 'scale(1.05)',
                      },
                      '&:active': {
                        transform: 'scale(0.95)',
                      },
                    }}
                    aria-label="Send voice message"
                  >
                    <ArrowUp size={20} />
                  </IconButton>
                </motion.div>
              </Box>
            </motion.div>
          ) : (
            <motion.div
              key="input"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ width: '100%' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 1,
                  p: 1,
                }}
              >
                {/* Text Input */}
                <Box
                  sx={{
                    flex: 1,
                    minHeight: { xs: 44, sm: 44, md: 44 },
                    maxHeight: 128,
                    overflow: 'auto',
                  }}
                >
                  <Box
                    component="textarea"
                    value={text}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={sending}
                    placeholder="Message Xvago"
                    rows={1}
                    sx={{
                      width: '100%',
                      resize: 'none',
                      backgroundColor: 'transparent',
                      outline: 'none',
                      border: 'none',
                      color: 'text.primary',
                      fontSize: { xs: '0.9rem', sm: '0.95rem', md: '0.95rem' },
                      lineHeight: 1.5,
                      py: 1.5,
                      px: 1,
                      fontFamily: 'inherit',
                      '&::placeholder': {
                        color: 'text.disabled',
                        opacity: 0.6,
                      },
                      '&:disabled': {
                        color: 'text.disabled',
                      },
                    }}
                  />
                </Box>

                {/* Voice/Send Button */}
                <AnimatePresence mode="wait">
                  {!text.trim() && !sending ? (
                    <motion.div
                      key="voice"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Tooltip title={recordingError || 'Send voice message'}>
                        <IconButton
                          onClick={handleVoiceClick}
                          disabled={recordingState === 'processing'}
                          size="small"
                          sx={{
                            p: 1.25,
                            borderRadius: '12px',
                            color: 'text.secondary',
                            transition: 'background-color 0.2s ease',
                            '&:hover': {
                              backgroundColor: 'rgba(0, 0, 0, 0.06)',
                            },
                          }}
                          aria-label="Start voice recording"
                        >
                          <MicIcon sx={{ width: 20, height: 20 }} />
                        </IconButton>
                      </Tooltip>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="send"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <IconButton
                        onClick={sending ? handlePause : handleSend}
                        disabled={!sending && !text.trim()}
                        size="small"
                        sx={{
                          p: 1.25,
                          borderRadius: '12px',
                          backgroundColor: sending || text.trim() ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.3)',
                          color: 'white',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            backgroundColor: sending || text.trim() ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.3)',
                            transform: 'scale(1.05)',
                          },
                          '&:active': {
                            transform: 'scale(0.95)',
                          },
                          '&.Mui-disabled': {
                            backgroundColor: 'rgba(0, 0, 0, 0.3)',
                            color: 'white',
                          },
                        }}
                        aria-label={sending ? 'Pause stream' : 'Send message'}
                      >
                        {sending ? <PauseIcon sx={{ width: 20, height: 20 }} /> : <ArrowUp size={20} />}
                      </IconButton>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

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
