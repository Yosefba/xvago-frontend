// src/context/ChatContext.tsx
import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { Chat, Message } from '../types/chat';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/authContext';

interface ChatContextProps {
    // ----- chats -------------------------------------------------
    chats: Chat[];
    chatId: string | undefined;
    setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
    setIsFresh: React.Dispatch<React.SetStateAction<Set<string>>>;

    // ----- selected chat -----------------------------------------
    selectedChat?: Chat;
    selectChat: (chat: Chat) => void;
    deselectChat: () => void;

    // ----- messages ---------------------------------------------
    messages: Message[];
    /** Append messages to the *bottom* (newer messages) */
    appendMessages: (msgs: Message[]) => void;
    /** Prepend messages to the *top* (older messages) */
    prependMessages: (msgs: Message[]) => void;
    /** Replace an existing message (used for streaming updates) */
    patchMessage: (id: string, patch: Partial<Message>) => void;
    /** Reset the whole list (when a new chat is opened) */
    resetMessages: () => void;

    // ----- loading flags -----------------------------------------
    loadingHistory: boolean;
    setLoadingHistory: React.Dispatch<React.SetStateAction<boolean>>;

    // ----- helper ------------------------------------------------
    isChatSelected: boolean;
    isFresh: Set<string>;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { chatId } = useParams<{ chatId?: string }>();
    const [chats, setChats] = useState<Chat[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [isFresh, setIsFresh] = useState<Set<string>>(new Set());
    const [selectedChat, setSelectedChat] = useState<Chat | undefined>(undefined); 

    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        if (chatId) {
            const chat = chats.find(c => c.id === chatId);
            if (chat) {
                setSelectedChat(chat);
                navigate(`/chats/${chat.id}`);
            }
        }
    }, [chatId, chats, navigate]);

    useEffect(() => {
        if (!user) {
            clear();
        }
    }, [user?.id]);

    const selectChat = useCallback(
        (chat: Chat) => {
            setSelectedChat(chat);
            navigate(`/chats/${chat.id}`);
            if (chat.id !== selectedChat?.id) setMessages([]); // clear old messages – will be filled by ChatView
        },
        [navigate, setSelectedChat, setMessages],
    );

    const deselectChat = useCallback(() => {
        setSelectedChat(undefined);
        setMessages([]);
        navigate(`/`);
    }, [navigate, setSelectedChat, setMessages]);

    const appendMessages = useCallback((msgs: Message[]) => {
        setMessages(prev => [...prev, ...msgs]);
    }, []);

    const prependMessages = useCallback((msgs: Message[]) => {
        setMessages(prev => [...msgs, ...prev]);
    }, []);

    const resetMessages = useCallback(() => setMessages([]), []);

    /** Find a message by id and shallow‑merge the patch */
    const patchMessage = useCallback((id: string, patch: Partial<Message>) => {
        setMessages(prev => prev.map(msg => (msg.id === id ? { ...msg, ...patch } : msg)));
    }, []);

    const clear = () => {
        setChats([]);
        setSelectedChat(undefined);
        setMessages([]);
    };

    return (
        <ChatContext.Provider
            value={{
                chats,
                chatId,
                setChats,
                selectedChat,
                selectChat,
                deselectChat,
                messages,
                appendMessages,
                prependMessages,
                patchMessage,
                resetMessages,
                loadingHistory,
                setLoadingHistory,
                isChatSelected: !!selectedChat,
                isFresh,
                setIsFresh,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = (): ChatContextProps => {
    const ctx = useContext(ChatContext);
    if (!ctx) throw new Error('useChat must be used within ChatProvider');
    return ctx;
};
