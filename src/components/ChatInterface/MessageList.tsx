import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Container,
  Paper,
  Typography,
  CircularProgress,
} from '@mui/material';
import { ChatMessage, CustomMessage, isCustom, isPlaceholder, isText } from '../../api/chatApi';
import { CustomAssistantMessage } from './CustomAssistantMessage';


const MessageList = React.memo(
  ({ messages, loading }: { messages: ChatMessage[]; loading: boolean }) => {
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    return (
      <Box
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <Container
          maxWidth="md"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            pb: 16,
            position: 'relative',
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            {messages.map((msg, index) => {
              const key = msg.seq ?? index;

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent:
                        msg.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '100%',
                    }}
                  >
                    <Paper
                      elevation={1}
                      sx={{
                        p: 2,
                        maxWidth: '80%',
                        bgcolor: (t) =>
                          msg.role === 'user'
                            ? t.palette.background.paper
                            : t.palette.background.default,
                        borderRadius: 3,
                        borderBottomRightRadius: msg.role === 'user' ? 0 : 20,
                        borderBottomLeftRadius: msg.role === 'user' ? 20 : 0,
                        border:
                          msg.role === 'user'
                            ? (t) => `1px solid ${t.palette.divider}`
                            : 'none',
                        boxShadow: 'none',
                      }}
                    >
                      {isPlaceholder(msg) && msg.status === 'pending' ? (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                          }}
                        >
                          <CircularProgress size={20} />
                          <Typography variant="body2" color="text.secondary">
                            AI is thinking…
                          </Typography>
                        </Box>
                      ) : isCustom(msg) ? (
                        CustomAssistantMessage(msg as CustomMessage)
                      ) : isText(msg) ? (
                        <Typography>{msg.content}</Typography>
                      ) : (
                        <Typography color="error">
                          Unknown message format
                        </Typography>
                      )}
                    </Paper>
                  </Box>
                </motion.div>
              );
            })}

            {loading && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    borderBottomLeftRadius: 20,
                    bgcolor: 'background.paper',
                  }}
                >
                  <CircularProgress size={20} />
                </Paper>
              </Box>
            )}

            <div ref={endRef} />
          </Box>
        </Container>
      </Box>
    );
  }
);

export default MessageList;
