import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Box, Container, Paper, Typography, CircularProgress } from '@mui/material';

import { Message } from '../../types/chat';
import { CustomAssistantMessage } from './CustomAssistantMessage';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MessageList = React.memo(({ messages, loading }: { messages: Message[]; loading: boolean }) => {
    const endRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);
    console.log(messages);
    return (
        <Box
            sx={{
                flexGrow: 1,
                overflow: 'auto',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                mt: '94px',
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
                        const key = msg.id ?? index;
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
                                        justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                        maxWidth: '100%',
                                    }}
                                >
                                    <Paper
                                        elevation={1}
                                        sx={{
                                            p: 1,
                                            maxWidth: '80%',
                                            bgcolor: t =>
                                                msg.role === 'user'
                                                    ? t.palette.background.default
                                                    : t.palette.background.paper,
                                            borderRadius: 2,
                                            borderBottomRightRadius: msg.role === 'user' ? 0 : 20,
                                            borderBottomLeftRadius: msg.role === 'user' ? 20 : 0,
                                            border:
                                                msg.role === 'user' ? t => `1px solid ${t.palette.divider}` : 'none',
                                            boxShadow: 'none',
                                        }}
                                    >
                                        {msg.role === 'tool' && CustomAssistantMessage({...msg, customContent: {data: {}, metadata: JSON.parse(msg.content)}})}
                                        {msg.customContent && CustomAssistantMessage(msg)}
                                        {msg.role !== 'tool' && <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>}
                                    </Paper>
                                </Box>
                            </motion.div>
                        );
                    })}

                    {/* {loading && (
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
                    )} */}

                    <div ref={endRef} />
                </Box>
            </Container>
        </Box>
    );
});

export default MessageList;
