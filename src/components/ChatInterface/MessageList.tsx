import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Container, Paper, Button, Grow, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Components } from 'react-markdown';
import { TbMessageCirclePlus } from 'react-icons/tb';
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
  const { chatId } = useParams<{
    chatId: string;
  }>();
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'instant' });
  }, [messages, loading]);

  const handleContinue = async (message: Message) => {
    console.log('continue', resuming);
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

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        mt: 10,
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
          console.log(messages);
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
                      p: '10px 16px',
                      boxShadow: 'none',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      bgcolor: t => (msg.role === 'user' ? t.palette.background.default : t.palette.background.paper),
                      borderRadius: 4,
                      color: '#0f1315ff',
                      fontSize: '16px',
                    }}
                  >
                    {/* Show status indicator for streaming assistant messages */}
                    <AnimatePresence mode="wait">
                      {isAssistant && msg.streamStatus && !msg.content && (
                        <StatusIndicator status={msg.streamStatus.status} message={msg.streamStatus.message} />
                      )}
                    </AnimatePresence>

                    {msg.role === 'tool' &&
                      CustomAssistantMessage({
                        ...msg,
                        customContent: { data: {}, metadata: msg.content[0].output.value },
                      })}
                    {msg.customContent && CustomAssistantMessage(msg)}
                    {msg.role !== 'tool' && msg.content && (
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </Paper>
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
            borderRadius: 2,
            boxShadow: '0 2px 4px 0 rgba(0,0,0,.05)',
            mb: 5,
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
