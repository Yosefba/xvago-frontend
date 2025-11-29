// src/context/ChatContext.tsx
import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef, useMemo } from 'react';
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
  markChatAsFresh: (chatId: string) => void;
  markChatAsNotFresh: (chatId: string) => void;

  // ----- selected chat -----------------------------------------
  selectedChat?: Chat;
  selectChat: (chat: Chat) => void;
  deselectChat: () => void;
  createAndSelectNewChat: () => Promise<string>;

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
  const { chatId } = useParams<{ chatId?: string }>();
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [isFresh, setIsFresh] = useState<Set<string>>(new Set());
  const isFreshRef = useRef<Set<string>>(new Set()); // Synchronous tracking for immediate checks
  const previousChatIdRef = useRef<string | undefined>(undefined);

  const navigate = useNavigate();
  const { user } = useAuth();

  // Derive selectedChat from chatId and chats - URL is the single source of truth
  const selectedChat = useMemo(() => {
    if (!chatId) return undefined;

    const chat = chats.find(c => c.id === chatId);

    // If chat is not in user's chats, it might be a public/shared chat (only for non-logged-in users)
    if (!chat && !user?.id) {
      return {
        id: chatId,
        title: '', // Will be updated when messages load or stay as fallback
        createdAt: new Date().toISOString(),
        finishedAt: '',
        isPinned: false,
      };
    }

    return chat;
  }, [chatId, chats, user?.id]);

  // Clear messages when switching to a different chat
  useEffect(() => {
    // Don't clear if it's the same chat
    if (previousChatIdRef.current === chatId) {
      return;
    }

    // Don't clear messages if this is a fresh chat (actively being created)
    // Use ref for synchronous check since state updates are async
    if (chatId && isFreshRef.current.has(chatId)) {
      previousChatIdRef.current = chatId;
      return;
    }

    // Clear messages when switching chats or going to home
    setMessages([]);
    previousChatIdRef.current = chatId;
  }, [chatId]);

  const selectChat = useCallback(
    (chat: Chat) => {
      // Just navigate - let the URL change handle the rest
      navigate(`/chats/${chat.id}`, { replace: false });
    },
    [navigate],
  );

  // Helper functions to manage isFresh state and ref synchronously
  const markChatAsFresh = useCallback((chatId: string) => {
    isFreshRef.current = new Set(isFreshRef.current).add(chatId);
    setIsFresh(prev => new Set(prev).add(chatId));
  }, []);

  const markChatAsNotFresh = useCallback((chatId: string) => {
    isFreshRef.current.delete(chatId);
    setIsFresh(prev => {
      const next = new Set(prev);
      next.delete(chatId);
      return next;
    });
  }, []);

  const createAndSelectNewChat = useCallback(async (): Promise<string> => {
    // Create new chat via API
    const newChat = await chatApi.createChat();

    // Add to chats array
    setChats(prev => [...prev, newChat]);

    // Mark as fresh (actively streaming)
    markChatAsFresh(newChat.id);

    // Navigate to the new chat - the useEffect will handle message clearing and previousChatIdRef
    navigate(`/chats/${newChat.id}`);

    return newChat.id;
  }, [navigate, markChatAsFresh]);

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
    setMessages([]);
    previousChatIdRef.current = undefined;
    navigate(`/`);
  }, [navigate]);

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
    setMessages([]);
    setChats([]);
    previousChatIdRef.current = undefined;
  };

  // ----- Chat management methods ----------------------------------------

  const pinChat = useCallback(async (chatId: string, isPinned: boolean) => {
    try {
      await chatApi.togglePinChat(chatId, isPinned);
      // Update local state (selectedChat will update automatically via useMemo)
      setChats(prev => prev.map(chat => (chat.id === chatId ? { ...chat, isPinned } : chat)));
    } catch (error) {
      console.error('Failed to pin/unpin chat', error);
      throw error;
    }
  }, []);

  const deleteChat = useCallback(
    async (chatIdToDelete: string) => {
      try {
        await chatApi.deleteChat(chatIdToDelete);
        // Remove from local state
        setChats(prev => prev.filter(chat => chat.id !== chatIdToDelete));
        // If the deleted chat was selected, deselect it
        if (chatId === chatIdToDelete) {
          deselectChat();
        }
      } catch (error) {
        console.error('Failed to delete chat', error);
        throw error;
      }
    },
    [chatId, deselectChat],
  );

  const renameChat = useCallback(async (chatId: string, title: string) => {
    try {
      await chatApi.renameChat(chatId, title);
      // Update local state (selectedChat will update automatically via useMemo)
      setChats(prev => prev.map(chat => (chat.id === chatId ? { ...chat, title } : chat)));
    } catch (error) {
      console.error('Failed to rename chat', error);
      throw error;
    }
  }, []);

  return (
    <ChatContext.Provider
      value={{
        chats,
        chatId,
        setChats,
        selectedChat,
        selectChat,
        deselectChat,
        createAndSelectNewChat,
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
        markChatAsFresh,
        markChatAsNotFresh,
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
