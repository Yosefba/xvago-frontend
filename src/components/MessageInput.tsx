// src/components/MessageInput.tsx
import {
  Box,
  TextField,
  IconButton,
  Paper,
  CircularProgress,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { chatApi } from "../api/chatApi";
import { useChat } from "../context/ChatContext";
import { Message } from "../types/chat";
import { AnimatePresence, motion } from "framer-motion";

interface Props {
  /** May be undefined when the user has not yet started a conversation */
  chatId?: string;
}

/**
 * Handles three scenarios:
 *   1️⃣ chatId already exists → stream the message into that chat.
 *   2️⃣ chatId is undefined → create a new chat first, then stream.
 *   3️⃣ Optimistically display the user message and a live‑updating assistant placeholder.
 */
export const MessageInput: React.FC<Props> = ({ chatId }) => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const {
    selectedChat,
    selectChat,
    appendMessages,
    patchMessage,
    resetMessages,
    messages,
    setChats
  } = useChat();

  /** Helper – creates a brand new chat and selects it in the global store */
  const createAndSelectChat = useCallback(async () => {
    const newChat = await chatApi.createChat();
    setChats((prev) => [...prev, newChat])
    selectChat(newChat);
    console.log(newChat)
    return newChat.id;
  }, [selectChat]);

  const handleSend = useCallback(async () => {
    if (!text.trim()) return;
    setSending(true);

    // ----- 1️⃣ Ensure we have a chatId ---------------------------------
    let targetChatId = chatId;
    if (!targetChatId) {
      try {
        targetChatId = await createAndSelectChat();
        // When we created a fresh chat we also want to clear any stale messages
        resetMessages();
      } catch (e) {
        console.error("❌ Failed to create new chat", e);
        setSending(false);
        return;
      }
    }

    // ----- 2️⃣ Optimistically add the **user** message -----------------
    const userMessage: Message = {
      id: uuidv4(),
      chatId: targetChatId,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    appendMessages([userMessage]);
    setText(""); // clear the input

    // ----- 3️⃣ Insert a **placeholder** assistant message ---------------
    const assistantId = uuidv4();
    const placeholder: Message = {
      id: assistantId,
      chatId: targetChatId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    appendMessages([placeholder]);

    // ----- 4️⃣ Stream the assistant reply --------------------------------
    let buffer = "";
    try {
      await chatApi.postMessageStream(
        targetChatId,
        userMessage.content,
        (chunk: string) => {
          buffer += chunk;
          // Update the placeholder in‑place
          patchMessage(assistantId, { content: buffer });
          console.log(messages, chunk)
        }
      );
    } catch (e) {
      console.error("❌ Streaming error", e);
      // If the stream aborts we still keep the partial response – you could
      // also replace it with an error message if you prefer.
    } finally {
      setSending(false);
    }
  }, [
    text,
    chatId,
    createAndSelectChat,
    appendMessages,
    patchMessage,
    resetMessages,
    selectChat,
  ]);

  /** Enter (without Shift) = send */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        animate={{
          y: messages.length === 0 ? "-40vh" : 0,
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        style={{
          position: "sticky",
          bottom: 0,
        }}
      >
        <Paper
          elevation={2}
          sx={{
            p: 1,
            display: "flex",
            alignItems: "center",
            backgroundColor: (t) => t.palette.background.paper,
            width: '100%'
          }}
        >
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Write a message…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sending}
            sx={{ mr: 1 }}
          />
          <IconButton
            color="primary"
            onClick={handleSend}
            disabled={sending || !text.trim()}
            size="large"
            aria-label="Send message"
          >
            {sending ? <CircularProgress size={24} /> : <SendIcon />}
          </IconButton>
        </Paper>
      </motion.div>
    </AnimatePresence>
  );
};
