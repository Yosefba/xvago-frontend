// src/context/ChatContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import { Chat, Message } from '../types/chat';

interface ChatContextProps {
  // ----- chats -------------------------------------------------
  chats: Chat[];
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;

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
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | undefined>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  console.log(selectedChat)
  const selectChat = useCallback((chat: Chat) => {
    setSelectedChat(chat);
    setMessages([]); // clear old messages – will be filled by ChatView
  }, []);

  const deselectChat = useCallback(() => {
    setSelectedChat(undefined);
    setMessages([]);
  }, []);

  const appendMessages = useCallback((msgs: Message[]) => {
    setMessages((prev) => [...prev, ...msgs]);
  }, []);

  const prependMessages = useCallback((msgs: Message[]) => {
    setMessages((prev) => [...msgs, ...prev]);
  }, []);

  const resetMessages = useCallback(() => setMessages([]), []);

  /** Find a message by id and shallow‑merge the patch */
  const patchMessage = useCallback(
    (id: string, patch: Partial<Message>) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === id ? { ...msg, ...patch } : msg)),
      );
    },
    [],
  );

  return (
    <ChatContext.Provider
      value={{
        chats,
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
