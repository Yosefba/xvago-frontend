// import {
//   createContext,
//   useContext,
//   useState,
//   ReactNode,
//   Dispatch,
//   SetStateAction,
//   useMemo,
//   useCallback,
// } from "react";
// import { ChatMessage } from "../api/chatApi";
// import { Chat } from "../types/chat";

// interface ChatsContextValue {
//   chats: Chat[];
//   setChats: Dispatch<SetStateAction<Chat[]>>; // keep private if you wish
//   addChat: (chat: Chat) => void;
//   setChatMessages: (chatId: string, messages: ChatMessage[]) => void;
//   getChatById: (chatId: string) => Chat | undefined;
// }

// /* ---------- Context creation ---------- */
// const ChatsContext = createContext<ChatsContextValue | undefined>(undefined);

// /* ---------- Provider ---------- */
// export const ChatsProvider = ({ children }: { children: ReactNode }) => {
//   const [chats, setChats] = useState<Chat[]>([]);

//   // ---- Mutations -------------------------------------------------
//   const addChat = useCallback(
//     (chat: Chat) => setChats(prev => [...prev, chat]),
//     []
//   );

//   const setChatMessages = useCallback(
//     (id: string, messages: ChatMessage[]) =>
//       setChats(prev =>
//         prev.map(c => (c.id === id ? { ...c, messages } : c))
//       ),
//     []
//   );

//   const getChatById = useCallback(
//     (id: string) => chats?.find(c => c.id === id),
//     [chats]
//   );

//   // ---- Memoized value to avoid unnecessary re‑renders ----------
//   const value = useMemo(
//     () => ({
//       chats,
//       setChats,
//       addChat,
//       setChatMessages,
//       getChatById,
//     }),
//     [chats, setChats, addChat, setChatMessages, getChatById]
//   );
  

//   return (
//     <ChatsContext.Provider value={value}>{children}</ChatsContext.Provider>
//   );
// };

// /* ---------- Hook (re‑exported for convenience) ---------- */
// export const useChats = (): ChatsContextValue => {
//   const ctx = useContext(ChatsContext);
//   if (!ctx) {
//     throw new Error("useChats must be used within a ChatsProvider");
//   }
//   return ctx;
// };
