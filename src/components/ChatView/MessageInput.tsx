// src/components/MessageInput.tsx
import {
    Box,
    TextField,
    IconButton,
    Paper,
    CircularProgress,
    Container,
    InputAdornment,
    Button,
    Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { chatApi } from '../../api/chatApi';
import { useChat } from '../../context/ChatContext';
import { Message } from '../../types/chat';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { TbMessageCirclePlus } from 'react-icons/tb';

/**
 * Handles three scenarios:
 *   1️⃣ chatId already exists → stream the message into that chat.
 *   2️⃣ chatId is undefined → create a new chat first, then stream.
 *   3️⃣ Optimistically display the user message and a live‑updating assistant placeholder.
 */
export const MessageInput: React.FC = () => {
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const navigate = useNavigate();
    const { chatId, selectChat, setChats, appendMessages, patchMessage, resetMessages, chats, messages, setIsFresh } =
        useChat();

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
     *  Main “send” flow – optimistic UI + streaming assistant
     * -------------------------------------------------------------- */
    const handleSend = useCallback(async () => {
        if (!text.trim()) return;
        setSending(true);

        // ----- 1️⃣ Resolve the target chat id ---------------------------------
        let targetChatId = chatId;
        if (!targetChatId) {
            try {
                // If we are “outside” a chat page we must create one on‑the‑fly.
                targetChatId = await createAndSelectChat();
                // The new chat already called resetMessages() via `selectChat`,
                // but we call it again for safety in case the UI was already showing
                // a stale list (race‑condition guard).
                resetMessages();
            } catch (e) {
                console.error('❌ Failed to create new chat', e);
                setSending(false);
                return;
            }
        }
        setIsFresh(prev => new Set(prev).add(targetChatId));

        // ----- 2️⃣ Optimistically add the **user** message --------------------
        const userMessage = {
            id: uuidv4(),
            chatId: targetChatId,
            role: 'user' as const,
            content: text,
            createdAt: new Date().toISOString(),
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
        };
        appendMessages([placeholder]);

        // ----- 4️⃣ Stream the assistant reply --------------------------------
        let buffer = '';
        try {
            await chatApi.postMessageStream(
                targetChatId,
                userMessage.content,
                (chunk: string) => {
                    // The API pushes a tiny chunk (e.g. a token)
                    buffer += chunk;
                    patchMessage(assistantId, { content: buffer });
                },
                customData => appendMessages([customData]),
            );
        } catch (e) {
            console.error('❌ Streaming error', e);
            // The placeholder remains with whatever we got; you could also
            // replace it with an error message here.
        } finally {
            setSending(false);
            setIsFresh(prev => new Set(prev).difference(new Set([targetChatId])));
        }
    }, [text, chatId, createAndSelectChat, appendMessages, patchMessage, resetMessages]);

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
        <AnimatePresence>
            {/* Wrapper div with extended background */}
            <div
                style={{
                    position: 'sticky',
                    bottom: 0,
                    height: 'calc(120px)', // TextField height + bottom offset
                }}
            >
                <motion.div
                    animate={{
                        y: !chatId ? '-40vh' : 0,
                    }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    style={{
                        position: 'absolute',
                        bottom: 22, // Keep your original offset
                        width: '100%',
                    }}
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
                                        onClick={handleSend}
                                        disabled={sending || !text.trim()}
                                        size="large"
                                        aria-label="Send message"
                                    >
                                        {sending ? <CircularProgress size={24} /> : <SendIcon />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            px: 2,
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 6,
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
                                py: 1.5,
                                fontSize: '0.95rem',
                            },
                        }}
                    />
                </motion.div>

                {/* White background filler */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        width: '100%',
                        height: '50px',
                        backgroundColor: 'white',
                        zIndex: -1, // Place behind the TextField
                    }}
                />
            </div>
        </AnimatePresence>
    );
};
