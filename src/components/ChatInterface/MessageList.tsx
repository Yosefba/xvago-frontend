import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Box, Container, Paper, Button, Grow } from '@mui/material';

import { Message } from '../../types/chat';
import { CustomAssistantMessage } from './CustomAssistantMessage';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { TbMessageCirclePlus } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';

const MessageList = React.memo(({ messages, loading }: { messages: Message[]; loading: boolean }) => {
  const endRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'instant' });
  }, [messages, loading]);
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
          const key = msg.id ?? index;

          return (
            <motion.div key={key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexGrow: 1,
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <Paper
                  elevation={1}
                  sx={{
                    p: '10px 16px',
                    maxWidth: msg.role === 'user' ? 'calc(100% - 80px)' : '100%',
                    boxShadow: 'none',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    bgcolor: t => (msg.role === 'user' ? t.palette.background.default : t.palette.background.paper),
                    borderRadius: 4,
                    color: '#0f1315ff',
                    fontSize: '16px',
                  }}
                >
                  {msg.role === 'tool' &&
                    CustomAssistantMessage({
                      ...msg,
                      customContent: { data: {}, metadata: msg.content[0].output.value },
                    })}
                  {msg.customContent && CustomAssistantMessage(msg)}
                  {msg.role !== 'tool' && <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>}
                </Paper>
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
