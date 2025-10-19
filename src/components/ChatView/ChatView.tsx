// src/components/ChatView.tsx
import { Container, Paper } from '@mui/material';
import { useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { MessageInput } from './MessageInput';
import MessageList from '../ChatInterface/MessageList';
import { useChatHistory } from '../../hooks/useChatHistory';

export const ChatView = () => {
    const { messages, loadingHistory } = useChat();

    const listRef = useRef<HTMLUListElement>(null);
    const { sentinelRef } = useChatHistory(listRef.current);

    return (
        <Paper
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'auto',
                position: 'relative',
                padding: '0 calc((100% - 1000px) / 2)',
            }}
            className="scrollable"
        >
            {/* Header */}
            {/* <Paper elevation={1} sx={{ p: 2 }}>
        <Typography variant="h6">{selectedChat.title || 'Untitled chat'}</Typography>
      </Paper> */}

            {/* Message list */}
            <MessageList messages={messages} loading={false} />

            {/* Input area */}
            <MessageInput />
            {/* Global overlay while we fetch the whole history */}
        </Paper>
    );
};
