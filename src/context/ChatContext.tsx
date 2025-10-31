// src/context/ChatContext.tsx
import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { Chat, Message } from '../types/chat';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import { chatApi } from '../api/chatApi';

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

  // ----- chat management ---------------------------------------
  pinChat: (chatId: string, isPinned: boolean) => Promise<void>;
  deleteChat: (chatId: string) => Promise<void>;
  renameChat: (chatId: string, title: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { chatId, messageId } = useParams<{ chatId?: string; messageId?: string }>();
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [isFresh, setIsFresh] = useState<Set<string>>(new Set());
  const [selectedChat, setSelectedChat] = useState<Chat | undefined>(undefined);

  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!chatId) {
      setSelectedChat(undefined);
      return;
    }

    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;

    setSelectedChat(chat);

    if (messageId !== undefined) {
    } else {
      navigate(`/chats/${chat.id}`, { replace: true });
    }
  }, [chatId, chats, navigate, messageId]);

  useEffect(() => {
    if (!chatId) setMessages([]);
  }, [chatId]);

  const selectChat = useCallback(
    (chat: Chat) => {
      if (selectedChat?.id !== chat.id) {
        setMessages([]);
      }

      setSelectedChat(chat);
      navigate(`/chats/${chat.id}`, { replace: false });
    },
    [navigate, selectedChat],
  );

  // Load chats when user logs in, clear when user logs out
  useEffect(() => {
    if (!user) {
      clear();
      return;
    }

    const loadChats = async () => {
      try {
        const userChats = await chatApi.listUserChats();
        setChats(userChats);
      } catch (err) {
        console.error('Failed to load chats', err);
        // Optionally expose error state via context if needed
      }
    };

    loadChats();
  }, [user?.id]);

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
    setSelectedChat(undefined);
    setMessages([]);
    setChats([]);
  };

  // ----- Chat management methods ----------------------------------------

  const pinChat = useCallback(
    async (chatId: string, isPinned: boolean) => {
      try {
        await chatApi.togglePinChat(chatId, isPinned);
        // Update local state
        setChats(prev => prev.map(chat => (chat.id === chatId ? { ...chat, isPinned } : chat)));
        // Update selected chat if it's the one being pinned
        if (selectedChat?.id === chatId) {
          setSelectedChat(prev => (prev ? { ...prev, isPinned } : prev));
        }
      } catch (error) {
        console.error('Failed to pin/unpin chat', error);
        throw error;
      }
    },
    [selectedChat],
  );

  const deleteChat = useCallback(
    async (chatId: string) => {
      try {
        await chatApi.deleteChat(chatId);
        // Remove from local state
        setChats(prev => prev.filter(chat => chat.id !== chatId));
        // If the deleted chat was selected, deselect it
        if (selectedChat?.id === chatId) {
          deselectChat();
        }
      } catch (error) {
        console.error('Failed to delete chat', error);
        throw error;
      }
    },
    [selectedChat, deselectChat],
  );

  const renameChat = useCallback(
    async (chatId: string, title: string) => {
      try {
        await chatApi.renameChat(chatId, title);
        // Update local state
        setChats(prev => prev.map(chat => (chat.id === chatId ? { ...chat, title } : chat)));
        // Update selected chat if it's the one being renamed
        if (selectedChat?.id === chatId) {
          setSelectedChat(prev => (prev ? { ...prev, title } : prev));
        }
      } catch (error) {
        console.error('Failed to rename chat', error);
        throw error;
      }
    },
    [selectedChat],
  );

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
        pinChat,
        deleteChat,
        renameChat,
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
