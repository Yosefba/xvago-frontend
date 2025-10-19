import { useEffect, useRef, useState } from "react";
import { getSocket } from "./socketSingleton";
import { ChatMessage, isPlaceholder } from "../../../api/chatApi";

/* --------------------------------------------------------------
   Options you pass when you call the hook
   ------------------------------------------------------------ */
interface UseSocketOptions {
  url: string;
  withCredentials?: boolean;
}

/* --------------------------------------------------------------
   Hook signature – exactly the same as before, so you can keep
   the rest of your component unchanged.
   ------------------------------------------------------------ */
export const useSocket = (
  chatId: string | undefined,
  messages: ChatMessage[],
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>,
  options: UseSocketOptions
) => {
  /* --------------------------------------------------------------
     1️⃣  Get (or create) the singleton socket once.
         `getSocket` returns a cached instance, keeping the real
         connection alive across component mounts.
     ------------------------------------------------------------ */
  const socket = getSocket(options.url, options.withCredentials);

  /* --------------------------------------------------------------
     2️⃣  Local UI state – whether the socket is currently
         connected. Initialise from the socket’s current status.
     ------------------------------------------------------------ */
  const [isConnected, setIsConnected] = useState(socket.connected);

  /* --------------------------------------------------------------
     3️⃣  Keep track of the *previous* chatId so we can
         optionally tell the server we are leaving that room.
     ------------------------------------------------------------ */
  const prevChatIdRef = useRef<string | undefined>(undefined);

  /* --------------------------------------------------------------
     4️⃣  Attach the core listeners **once** – they never depend on
         `chatId`.  They listen for connection changes and
         incoming assistant messages.
     ------------------------------------------------------------ */
  useEffect(() => {
    const onConnect = () => {
      setIsConnected(true);
      console.info("✅ WS connected – socket.id =", socket.id);
      // If we already know a chatId at the moment of connection,
      // join it immediately.
      if (chatId) socket.emit("joinChat", { chatId });
    };

    const onDisconnect = () => {
      setIsConnected(false);
      console.warn("⚠️ WS disconnected");
    };

    const onMessage = (incoming: ChatMessage) => {
      setMessages((prev) => {
        /* ----------------------------------------------------------
         * 1️⃣ Try to find a *placeholder* that matches the incoming
         *    message (by id or seq).  If found, replace it.
         * ---------------------------------------------------------- */
        const placeholderIdx = prev.findIndex(
          (msg) =>
            isPlaceholder(msg) &&
            // server‑generated id (or seq) must match
            ((msg as any).id && (msg as any).id === (incoming as any).id) ||
            ((msg as any).seq && (msg as any).seq === (incoming as any).seq)
        );

        if (placeholderIdx !== -1) {
          const newArray = [...prev];
          newArray[placeholderIdx] = { ...incoming };
          return newArray;
        }

        /* ----------------------------------------------------------
         * 2️⃣ No placeholder → just push the incoming message.
         *    This covers the “initial load from history” case or
         *    a server‑sent message that arrived before the
         *    placeholder could be added.
         * ---------------------------------------------------------- */
        return [...prev, incoming];
      });
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("assistantMessage", onMessage);

    // If the socket is already open when this component mounts,
    // we need to sync the UI state right away.
    if (socket.connected) {
      setIsConnected(true);
      if (chatId) socket.emit("joinChat", { chatId });
    }

    // Cleanup – only the listeners, we *keep* the socket alive.
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("assistantMessage", onMessage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount

  /* --------------------------------------------------------------
     5️⃣  Keep the server‑side room in sync whenever `chatId`
         changes **or** the socket becomes (re)connected.
     ------------------------------------------------------------ */
  useEffect(() => {
    // If we have no chatId or the socket isn’t ready, do nothing.
    if (!chatId || !socket.connected) {
      prevChatIdRef.current = chatId; // remember even a `undefined` value
      return;
    }

    // If we were previously in a different chat, tell the server we’re leaving.
    if (prevChatIdRef.current && prevChatIdRef.current !== chatId) {
      socket.emit("leaveChat", { chatId: prevChatIdRef.current });
      console.info(
        `🔄 Leaving chat ${prevChatIdRef.current} → joining ${chatId}`
      );
    }

    // Join the new chat.
    socket.emit("joinChat", { chatId });
    console.info(`🔁 Joined chat ${chatId}`);

    // Remember the current id for the next change.
    prevChatIdRef.current = chatId;
  }, [chatId, socket.connected]);

  /* --------------------------------------------------------------
     6️⃣  Helper to emit a user message (or any custom event).
     ------------------------------------------------------------ */
  const emitMessage = (msg: unknown) => {
    if (socket.connected) {
      socket.emit("message", msg);
    } else {
      console.warn("⚠️ Socket not connected – message dropped");
    }
  };

  return { isConnected, emitMessage };
};
