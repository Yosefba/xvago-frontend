import React, { useState, useEffect, useRef, useMemo } from "react";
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
  useMediaQuery,
  useTheme,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { io } from "socket.io-client";
import { CustomAssistantMessage } from "./CustomAssistantMessage";
import { ResponsiveSidebar } from "./Sidebar";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";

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

export const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [marginLeft, setMarginLeft] = useState(
    !isMobile && isExpanded ? "240px" : !isMobile ? "70px" : "0"
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socket = useMemo(
    () =>
      io("http://localhost:3000", {
        withCredentials: true,
      }),
    []
  );

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    setMarginLeft(!isMobile && isExpanded ? "240px" : !isMobile ? "70px" : "0");
  }, [isMobile, isExpanded]);

  // Socket event handlers
  useEffect(() => {
    const handleConnect = () => {
      console.log("Socket connected");
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      console.log("Socket disconnected");
      setIsConnected(false);
    };

    const handleMessage = (msg: Message) => {
      console.log("Received message:", msg);
      setMessages((prev) => [...prev, msg]);
    };

    // Check initial connection state
    if (socket.connected) {
      setIsConnected(true);
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("message", handleMessage);

    return () => {
      console.log("Cleaning up socket listeners");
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

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <ResponsiveSidebar
        isExpanded={isExpanded}
        setIsExpanded={setIsExpanded}
      />
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          bgcolor: (theme) => theme.palette.background.default,
          marginLeft: marginLeft,
          transition: "margin-left 225ms cubic-bezier(0, 0, 0.2, 1) 0ms",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          mt: "56px",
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
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          <Container
            maxWidth="md"
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              pb: 16,
              position: "relative",
            }}
          >
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}
            >
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent:
                        msg.role === "user" ? "flex-end" : "flex-start",
                      maxWidth: "100%",
                    }}
                  >
                    <Paper
                      elevation={1}
                      sx={{
                        p: 2,
                        maxWidth: "80%",
                        bgcolor: (theme) =>
                          msg.role === "user"
                            ? theme.palette.background.paper
                            : theme.palette.background.default,
                        borderRadius: 3,
                        borderBottomRightRadius: msg.role === "user" ? 0 : 20,
                        borderBottomLeftRadius: msg.role === "user" ? 20 : 0,
                        border: (theme) =>
                          msg.role === "user"
                            ? `1px solid ${theme.palette.divider}`
                            : "none",
                        boxShadow: "none",
                      }}
                    >
                      {msg.type === "custom" ? (
                        CustomAssistantMessage(msg as CustomMessage)
                      ) : (
                        <Typography>{msg.content}</Typography>
                      )}
                    </Paper>
                  </Box>
                </motion.div>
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
                    }}
                  >
                    <CircularProgress size={20} />
                  </Paper>
                </Box>
              )}

              <div ref={messagesEndRef} />
            </Box>
          </Container>
        </Box>
        {/* Animated input area */}
        <AnimatePresence>
          <motion.div
            animate={{
              y: messages.length === 0 ? "-40vh" : 0, // 50 % of viewport height upwards
            }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Container maxWidth="md" sx={{ p: 2, pt: 0 }}>
              <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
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
                      height: 120,
                      backgroundColor: (theme) =>
                        theme.palette.background.paper,
                      "& fieldset": {
                        borderColor: "rgba(0, 0, 0, 0.12)",
                      },
                      "&:hover fieldset": {
                        borderColor: "rgba(0, 0, 0, 0.23)",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: "rgba(0, 0, 0, 0.23)",
                      },
                    },
                    "& .MuiInputBase-input": {
                      color: "text.secondary",
                      py: 1.5,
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
                          }}
                        >
                          <SendIcon sx={{ fontSize: 20 }} />
                        </Fab>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </Container>
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  );
};
