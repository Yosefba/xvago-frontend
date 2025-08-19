import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  CircularProgress,
  Container,
  Fab,
  Fade,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  keyframes,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { io } from "socket.io-client";
import { CustomAssistantMessage } from "./CustomAssistantMessage";

const socket = io("http://localhost:3000", {
  withCredentials: true,
});

export type Message = TextMessage | CustomMessage;

export interface CustomMessage {
  role: "user" | "assistant";
  content: any;
  type?: "custom";
}

export interface TextMessage {
  role: "user" | "assistant";
  content: string;
  type?: "text";
}

const pulseAnimation = keyframes`
  0% { opacity: 0.6; }
  50% { opacity: 1; }
  100% { opacity: 0.6; }
`;

export const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Socket event handlers
  useEffect(() => {
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleMessage = (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("message", handleMessage);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("message", handleMessage);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    // Add user message
    const userMessage: Message = { role: "user", content: input, type: "text" };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/agents/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
        credentials: "include",
      });

      if (!response.ok) throw new Error("API error");

      const { response: aiResponse } = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: aiResponse,
          type: "text",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Error: Could not get response from AI",
          type: "text",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Initial welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: "Hello! How can I assist you today?",
          type: "text",
        },
      ]);
    }
  }, []);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        bgcolor: (theme) => theme.palette.background.default,
        position: "relative",
      }}
    >
      {/* Connection Status Indicator */}
      {!isConnected && (
        <Box
          sx={{
            position: "absolute",
            top: 8,
            left: 0,
            right: 0,
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Paper
            elevation={3}
            sx={{
              px: 2,
              py: 1,
              bgcolor: "error.main",
              color: "error.contrastText",
              borderRadius: 20,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <CircularProgress size={16} sx={{ color: "inherit" }} />
            <Typography variant="body2">
              Connection lost. Reconnecting...
            </Typography>
          </Paper>
        </Box>
      )}

      {/* Messages container */}
      <Box
        sx={{
          flexGrow: 1,
          overflow: "auto",
          p: 2,
          pb: 12,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Container
          maxWidth="md"
          sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}
        >
          {messages.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexGrow: 1,
              }}
            >
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{
                  textAlign: "center",
                  fontStyle: "italic",
                }}
              >
                {isConnected
                  ? "Send a message to start chatting"
                  : "Connecting..."}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {messages.map((msg, index) => (
                <Fade in key={index} timeout={300}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent:
                        msg.role === "user" ? "flex-end" : "flex-start",
                      maxWidth: "100%",
                    }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        maxWidth: "80%",
                        bgcolor:
                          msg.role === "user"
                            ? "primary.paper"
                            : "background.default",
                        borderRadius: 3,
                        borderBottomRightRadius: msg.role === "user" ? 0 : 20,
                        borderBottomLeftRadius: msg.role === "user" ? 20 : 0,
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      {msg.type === "custom" ? (
                        CustomAssistantMessage(msg as CustomMessage)
                      ) : (
                        <Typography
                        >
                          {msg.content}
                        </Typography>
                      )}
                    </Paper>
                  </Box>
                </Fade>
              ))}

              {loading && (
                <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      borderBottomLeftRadius: 20,
                      bgcolor: "background.paper",
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <CircularProgress
                      size={20}
                      sx={{
                        animation: `${pulseAnimation} 1.5s ease-in-out infinite`,
                      }}
                    />
                  </Paper>
                </Box>
              )}

              <div ref={messagesEndRef} />
            </Box>
          )}
        </Container>
      </Box>

      {/* Floating input area */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          position: "fixed",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          width: "90%",
          maxWidth: "md",
          zIndex: 1000,
        }}
      >

          <TextField
            fullWidth
            maxRows={6}
            variant="outlined"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={loading || !isConnected}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                height: 80,
                backgroundColor: "rgba(0, 0, 0, 0.02)", // Muted background
                "& fieldset": {
                  borderColor: "rgba(0, 0, 0, 0.12)", // Muted border
                },
                "&:hover fieldset": {
                  borderColor: "rgba(0, 0, 0, 0.23)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "rgba(0, 0, 0, 0.23)",
                },
              },
              "& .MuiInputBase-input": {
                color: "text.secondary", // Muted text color
                py: 1.5, // Increased padding
                fontSize: "0.95rem",
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Fab
                    type="submit"
                    size="small"
                    color="primary"
                    disabled={!input.trim() || loading || !isConnected}
                    aria-label="send message"
                    sx={{
                      width: 40,
                      height: 40,
                      minHeight: 40,
                      backgroundColor: "primary.main",
                      "&:disabled": {
                        backgroundColor: "rgba(0, 0, 0, 0.12)",
                        color: "rgba(0, 0, 0, 0.26)",
                      },
                    }}
                  >
                    <SendIcon sx={{ fontSize: 20 }} />
                  </Fab>
                </InputAdornment>
              ),
            }}
          />
      </Box>
    </Box>
  );
};
