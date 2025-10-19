/* --------------------------------------------------------------
   Imports (keep the same versions you already use)
   -------------------------------------------------------------- */
import React, { useEffect, useState, useCallback, useMemo, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Paper, Typography, CircularProgress } from '@mui/material';
import { useTheme, useMediaQuery } from '@mui/material';

import ChatInput from './ChatInput';
import { useSocket } from '../hooks/websocket/useSocket';
import { ChatMessage, createChat, CustomMessage, fetchChatHistory, TextMessage } from '../../api/chatApi';
import { ResponsiveSidebar } from '../Sidebar/Sidebar';
import MessageList from './MessageList';
import { useChat } from '../../context/ChatContext';

/* --------------------------------------------------------------
   Main Component – production ready
   -------------------------------------------------------------- */
export const ChatInterface: React.FC = () => {
    /* ---------- Router & Layout ---------- */
    const { chatId: paramChatId } = useParams<{ chatId?: string }>();
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    /* ---------- Local UI state ---------- */
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false); // true only while POST is in flight
    const [isExpanded, setIsExpanded] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [creatingChat, setCreatingChat] = useState(false); // true while we are POST‑ing a new chat
    /* ---------- Derived style value (margin‑left) ---------- */
    const marginLeft = useMemo(
        () => (!isMobile && isExpanded ? '240px' : !isMobile ? '70px' : '0'),
        [isMobile, isExpanded],
    );
    const [chatId, setChatId] = useState<string | null>(paramChatId ?? null);
    /* ---------- Context / Socket ---------- */
    // const { getChatById, setChatMessages } = useChat();

    // The socket hook must receive `undefined` or a falsy id when we have none.
    const { isConnected } = useSocket(chatId ?? undefined, messages, setMessages, {
        url: `${import.meta.env.VITE_REACT_APP_API_URL}/chats`,
        withCredentials: true,
    });

    useEffect(() => {
        setChatId(paramChatId ?? null);
        if (!paramChatId) {
            setMessages([]);
        }
    }, [paramChatId]);
    /* ---------- Load Chat History ---------- */
    useEffect(() => {
        if (!chatId) {
            return;
        }

        // 1️⃣ Try cached copy first
        // const cached = getChatById(chatId);
        // if (cached?.messages?.length) {
        //   setMessages(cached.messages);
        //   return;
        // }

        // 2️⃣ No cache → fetch from the API
        let isMounted = true;
        const controller = new AbortController();

        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const fetched = await fetchChatHistory(chatId, {
                    signal: controller.signal,
                });
                if (!isMounted) return;

                const withIds = fetched.history.map(msg => ({
                    ...msg,
                }));
                setMessages(withIds);
                // setChatMessages(chatId, withIds);
            } catch (err) {
                if (!isMounted) return;
                console.error(err);
                setError(err instanceof Error ? err.message : 'Failed to load chat history');
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        load();

        // Cleanup
        return () => {
            isMounted = false;
            controller.abort();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId]); // re‑run when we finally obtain a chatId

    const handleSubmit = useCallback(
        async (e: FormEvent) => {
            e.preventDefault();

            // Do not submit empty strings or while we are already POST‑ing
            if (!input.trim() || loading || creatingChat) return;

            // -----------------------------------------------------------------
            // 1️⃣ Optimistically add the user message (the UI never waits)
            // -----------------------------------------------------------------
            const optimisticSeq = messages.length + 1; // temporary seq
            const userMsg: TextMessage = {
                role: 'user',
                content: input.trim(),
                type: 'text',
                seq: optimisticSeq,
            };
            setMessages(prev => [...prev, userMsg]);
            setInput('');

            // -----------------------------------------------------------------
            // 2️⃣ If we don’t have a chatId yet → create one first
            // -----------------------------------------------------------------
            let effectiveChatId = chatId;
            if (!effectiveChatId) {
                try {
                    setCreatingChat(true);
                    const newChat = await createChat();
                    // Store it so that subsequent renders use the real id
                    setChatId(newChat.id);
                    effectiveChatId = newChat.id;

                    // Push the new URL so the address bar reflects the newly created chat
                    navigate(`/chats/${newChat.id}`, { replace: true });
                } catch (err) {
                    console.error(err);
                    setError(err instanceof Error ? err.message : 'Failed to create a new chat');
                    // Roll back the optimistic message (optional)
                    setMessages(prev => prev.filter(m => m !== userMsg));
                    setCreatingChat(false);
                    return; // abort the rest of the flow
                } finally {
                    setCreatingChat(false);
                }
            }

            // -----------------------------------------------------------------
            // 3️⃣ POST the message to the server (now we *do* have a chatId)
            // -----------------------------------------------------------------
            setLoading(true); // disables the input while the HTTP POST resolves
            try {
                const resp = await fetch(
                    `${import.meta.env.VITE_REACT_APP_API_URL}/api/chats/${effectiveChatId}/messages`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...userMsg, chatId: effectiveChatId }),
                        credentials: 'include',
                    },
                );

                // Server returns 202 + objects for the real userMessage and a placeholder
                if (!resp.ok) throw new Error(`API responded ${resp.status}`);

                const { userMessage, assistantPlaceholder } = await resp.json();

                // -----------------------------------------------------------------
                // 4️⃣ Replace the optimistic user message with the real server version
                // -----------------------------------------------------------------
                setMessages(prev => prev.map(msg => (msg.seq === userMsg.seq ? { ...msg, ...userMessage } : msg)));

                // -----------------------------------------------------------------
                // 5️⃣ Add a *pending* placeholder for the assistant reply.
                //    The real answer will later arrive via WebSocket.
                // -----------------------------------------------------------------
                const placeholderMsg: ChatMessage = {
                    role: 'assistant',
                    content: '', // empty while pending
                    type: 'placeholder',
                    status: 'pending',
                    seq: assistantPlaceholder.seq,
                };
                setMessages(prev => [...prev, placeholderMsg]);
            } catch (err) {
                console.error(err);
                // Show a *fallback* assistant message so the UI isn’t stuck with a pending spinner.
                const fallback: ChatMessage = {
                    role: 'assistant',
                    content: 'Error: Could not get a response from the AI (message not sent).',
                    type: 'text',
                };
                setMessages(prev => [...prev, fallback]);
                // Optionally also remove the optimistic user message if you want a stricter rollback.
            } finally {
                setLoading(false);
            }
        },
        // Dependencies: everything used from the outer scope that can change.
        [input, loading, creatingChat, chatId, messages, navigate, setChatId],
    );

    /* ---------- UI ---------- */
    return (
        <Box sx={{ display: 'flex', height: '100vh' }}>
            <ResponsiveSidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} />

            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: t => t.palette.background.default,
                    marginLeft,
                    transition: 'margin-left 225ms cubic-bezier(0,0,0.2,1) 0ms',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    mt: '56px',
                }}
            >
                {error && (
                    <Box
                        sx={{
                            p: 2,
                            bgcolor: 'error.light',
                            color: 'error.contrastText',
                        }}
                    >
                        <Typography variant="body2" aria-live="assertive">
                            {error}
                        </Typography>
                    </Box>
                )}

                {creatingChat && (
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
                        <CircularProgress size={24} />
                    </Box>
                )}

                <ChatInput
                    handleSubmit={handleSubmit}
                    input={input}
                    setInput={setInput}
                    isConnected={isConnected}
                    loading={loading || creatingChat}
                    messages={messages}
                />
            </Box>
        </Box>
    );
};

export default ChatInterface;
