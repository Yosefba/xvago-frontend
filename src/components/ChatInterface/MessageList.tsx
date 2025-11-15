import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Container, Paper, Button, Grow, Typography, alpha, IconButton, Tooltip } from '@mui/material';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { TbMessageCirclePlus, TbCopy, TbCheck } from 'react-icons/tb';
import { useNavigate, useParams } from 'react-router-dom';
import { chatApi } from '../../api/chatApi';
import { useChat } from '../../context/ChatContext';
import { Message, MessageStatus } from '../../types/chat';
import { CustomAssistantMessage } from './CustomAssistantMessage';
import { StatusIndicator } from './StatusIndicator';
import { markdownComponents } from './Markdown';

const MessageList = React.memo(({ messages, loading }: { messages: Message[]; loading: boolean }) => {
  const endRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { patchMessage, appendMessages, setChats } = useChat();
  const [resuming, setResuming] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { chatId } = useParams<{
    chatId: string;
  }>();
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'instant' });
  }, [messages, loading]);

  const handleContinue = async (message: Message) => {
    if (!chatId || resuming) return;
    setResuming(message.id);
    let buffer = message.content || '';

    try {
      await chatApi.resumeStream(
        chatId,
        (chunk: string) => {
          buffer += chunk;
          patchMessage(message.id, { content: buffer });
        },
        customData => appendMessages([customData]),
        title => setChats(prev => prev.map(c => (c.id === chatId ? { ...c, title } : c))),
      );
      patchMessage(message.id, { status: MessageStatus.COMPLETED });
    } catch (e) {
      console.error('❌ Resume error', e);
    } finally {
      setResuming(null);
    }
  };

  const handleCopy = async (message: Message) => {
    const textToCopy = typeof message.content === 'string' ? message.content : JSON.stringify(message.content);
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        // Fallback for browsers that don't support clipboard API
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        alignItems: 'center',
      }}
    >
      <Container
        maxWidth="md"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          pb: 4,
          gap: 2,
        }}
      >
        {messages.map((msg, index) => {
          const key = msg.id ?? index;
          const isUser = msg.role === 'user';
          const isAssistant = msg.role === 'assistant';
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              style={{ width: '100%' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    maxWidth: isUser ? '75%' : '100%',
                    width: isUser ? 'auto' : '100%',
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: '8px 12px',
                      boxShadow: 'none',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      bgcolor: t => (msg.role === 'user' ? alpha(t.palette.primary.main, 0.11) : t.palette.background.paper),
                      borderRadius: 4,
                      color: '#0f1315ff',
                    }}
                  >
                    {/* Show status indicator for streaming assistant messages */}
                    <AnimatePresence mode="wait">
                      {isAssistant && msg.streamStatus && !msg.content && (
                        <StatusIndicator status={msg.streamStatus.status} message={msg.streamStatus.message} />
                      )}
                    </AnimatePresence>

                    {msg.content && typeof msg.content === 'object' && msg.content !== null && CustomAssistantMessage(msg)}
                    {msg.content && typeof msg.content === 'string' && (
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </Paper>
                  {isUser && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
                      <Tooltip title={'Copy'} arrow>
                        <IconButton
                          size="small"
                          onClick={() => handleCopy(msg)}
                          sx={{
                            opacity: 0.5,
                            transition: 'opacity 0.2s',
                            '&:hover': {
                              opacity: 0.7,
                            },
                            color: 'text.secondary',
                            py: 0.5,
                            px: 0.75,
                          }}
                        >
                          {copiedId === msg.id ? <TbCheck size={16} /> : <TbCopy size={16} />}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                  {/* {msg.status === MessageStatus.INCOMPLETE && (
                    <Box sx={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<PlayArrowIcon />}
                        onClick={() => handleContinue(msg)}
                        disabled={resuming === msg.id}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontSize: '0.875rem',
                        }}
                      >
                        {resuming === msg.id ? 'Resuming...' : 'Continue'}
                      </Button>
                    </Box>
                  )} */}
                </Box>
              </Box>
            </motion.div>
          );
        })}

        <div ref={endRef} />
      </Container>
      <Grow in={messages?.length > 0} timeout={{ enter: 600, exit: 100 }}>
        <Button
          onClick={() => navigate('/')}
          startIcon={<TbMessageCirclePlus size={16} />}
          sx={{
            height: 36,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 2px 4px 0 rgba(0,0,0,.05)',
            mb: 1,
            px: 2,
            '& .MuiButton-startIcon': {
              marginRight: 0.5,
              display: 'flex',
              alignItems: 'center',
            },
            fontWeight: 500,
            color: 'text.primary',
          }}
          size="small"
        >
          New chat
        </Button>
      </Grow>
    </Box>
  );
});

export default MessageList;
