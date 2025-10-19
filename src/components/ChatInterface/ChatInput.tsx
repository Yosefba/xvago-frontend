// MessageInput.jsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Box, Container, TextField, Fab, InputAdornment } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { ChatMessage } from "../../api/chatApi";

const ChatInput = ({
  messages,
  input,
  setInput,
  handleSubmit,
  loading,
  isConnected,
}: {
  messages: ChatMessage[];
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  handleSubmit: (e: React.FormEvent<Element>) => Promise<void>;
  loading: boolean;
  isConnected: boolean;
}) => {
  return (
    <AnimatePresence>
      <motion.div
        animate={{
          y: messages.length === 0 ? "-40vh" : 0,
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
                  backgroundColor: (theme) => theme.palette.background.paper,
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
  );
};

export default ChatInput;
