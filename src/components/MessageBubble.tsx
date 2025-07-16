import React, { useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Avatar,
  IconButton,
  Tooltip,
  Chip,
  Fade,
  Grow,
  Zoom,
  Slide,
} from "@mui/material";
import {
  ContentCopy,
  ThumbUp,
  ThumbDown,
  Person,
  SmartToy,
  CheckCircle,
  Error as ErrorIcon,
  Schedule,
} from "@mui/icons-material";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Message } from "../types/chat";

interface MessageBubbleProps {
  message: Message;
  onReaction: (messageId: string, emoji: string) => void;
  onCopy: (content: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onReaction,
  onCopy,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const isUser = message.sender === "user";

  const handleCopy = async (content: string) => {
    await onCopy(content);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const getStatusIcon = () => {
    switch (message.status) {
      case "sending":
        return (
          <Zoom in timeout={200}>
            <Schedule
              sx={{
                fontSize: 16,
                color: "text.secondary",
                animation: "pulse 1.5s ease-in-out infinite",
                "@keyframes pulse": {
                  "0%, 100%": { opacity: 1 },
                  "50%": { opacity: 0.5 },
                },
              }}
            />
          </Zoom>
        );
      case "sent":
        return (
          <Zoom in timeout={200}>
            <CheckCircle sx={{ fontSize: 16, color: "success.main" }} />
          </Zoom>
        );
      case "error":
        return (
          <Zoom in timeout={200}>
            <ErrorIcon
              sx={{
                fontSize: 16,
                color: "error.main",
                animation: "shake 0.5s ease-in-out",
                "@keyframes shake": {
                  "0%, 100%": { transform: "translateX(0)" },
                  "25%": { transform: "translateX(-2px)" },
                  "75%": { transform: "translateX(2px)" },
                },
              }}
            />
          </Zoom>
        );
      default:
        return null;
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const memoizedComponents = useMemo(
    () => ({
      code({
        inline,
        className,
        children,
        ...props
      }: {
        inline?: boolean;
        className?: string;
        children?: React.ReactNode;
      }) {
        const languageMatch = /language-(\w+)/.exec(className || "");
        const language = languageMatch?.[1] || "text";
        
        if (!inline && languageMatch) {
          return (
            <Fade in timeout={500}>
              <Box sx={{ my: 1 }}>
                <SyntaxHighlighter
                  style={oneDark}
                  language={language}
                  PreTag="div"
                  customStyle={{
                    margin: 0,
                    borderRadius: "12px",
                    fontSize: "0.875rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  }}
                  {...props}
                >
                  {String(children).replace(/\n$/, "")}
                </SyntaxHighlighter>
              </Box>
            </Fade>
          );
        }

        return (
          <Box
            component="code"
            sx={{
              bgcolor: isUser ? "rgba(255, 255, 255, 0.2)" : "grey.100",
              px: 0.75,
              py: 0.25,
              borderRadius: 1,
              fontSize: "0.875rem",
              fontFamily: "monospace",
              transition: "background-color 0.2s ease-in-out",
              "&:hover": {
                bgcolor: isUser ? "rgba(255, 255, 255, 0.3)" : "grey.200",
              },
            }}
            {...props}
          >
            {children}
          </Box>
        );
      },
      p({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
        return (
          <Typography
            variant="body1"
            component="p"
            sx={{
              mb: 1,
              "&:last-child": { mb: 0 },
              lineHeight: 1.6,
            }}
            {...props}
          >
            {children}
          </Typography>
        );
      },
    }),
    [isUser]
  ); 

  return (
    <Grow in timeout={400}>
      <Box
        sx={{
          display: "flex",
          justifyContent: isUser ? "flex-end" : "flex-start",
          alignItems: "flex-start",
          gap: 1.5,
          mb: 3,
          px: 1,
          transition: "all 0.2s ease-in-out",
        }}
      >
        {!isUser && (
          <Zoom in timeout={300}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "primary.main",
                mt: 0.5,
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                "&:hover": {
                  transform: "scale(1.1) rotate(5deg)",
                  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
                },
              }}
            >
              <SmartToy sx={{ fontSize: 20 }} />
            </Avatar>
          </Zoom>
        )}

        <Box
          sx={{
            maxWidth: "75%",
            minWidth: "120px",
            position: "relative",
          }}
        >
          <Box
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
          >
            <Slide direction={isUser ? "left" : "right"} in timeout={300}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  bgcolor: isUser ? "primary.main" : "background.paper",
                  color: isUser ? "primary.contrastText" : "text.primary",
                  borderRadius: 3,
                  borderTopLeftRadius: !isUser ? 0.5 : 3,
                  borderTopRightRadius: isUser ? 0.5 : 3,
                  position: "relative",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  border: isUser ? "none" : "1px solid",
                  borderColor: "divider",
                  boxShadow: isUser
                    ? "0 4px 12px rgba(37, 99, 235, 0.2)"
                    : "0 2px 8px rgba(0, 0, 0, 0.05)",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: isUser
                      ? "0 8px 24px rgba(37, 99, 235, 0.3)"
                      : "0 4px 16px rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <ReactMarkdown components={memoizedComponents}>
                  {message.content}
                </ReactMarkdown>

                {/* Message Reactions */}
                {message.reactions && message.reactions.length > 0 && (
                  <Fade in timeout={400}>
                    <Box
                      sx={{
                        display: "flex",
                        gap: 0.5,
                        mt: 1.5,
                        flexWrap: "wrap",
                      }}
                    >
                      {message.reactions.map((reaction, index) => (
                        <Zoom key={index} in timeout={200 + index * 100}>
                          <Chip
                            label={`${reaction.emoji} ${reaction.count}`}
                            size="small"
                            variant={
                              reaction.userReacted ? "filled" : "outlined"
                            }
                            onClick={() =>
                              onReaction(message.id, reaction.emoji)
                            }
                            sx={{
                              height: 28,
                              fontSize: "0.75rem",
                              cursor: "pointer",
                              transition:
                                "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              "&:hover": {
                                transform: "scale(1.1) translateY(-1px)",
                                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
                              },
                              "&:active": {
                                transform: "scale(0.95)",
                              },
                            }}
                          />
                        </Zoom>
                      ))}
                    </Box>
                  </Fade>
                )}
              </Paper>
            </Slide>

            {/* Message Actions */}
            <Fade in={showActions} timeout={200}>
              <Box
                sx={{
                  position: "absolute",
                  top: -12,
                  right: isUser ? "auto" : -12,
                  left: isUser ? -12 : "auto",
                  display: "flex",
                  gap: 0.5,
                  bgcolor: "background.paper",
                  borderRadius: 2,
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  p: 0.5,
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Tooltip
                  title={copyFeedback ? "Copied!" : "Copy message"}
                  arrow
                >
                  <IconButton
                    size="small"
                    onClick={() => handleCopy(message.content)}
                    sx={{
                      p: 0.75,
                      transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        bgcolor: copyFeedback
                          ? "success.light"
                          : "action.hover",
                        transform: "scale(1.1)",
                        color: copyFeedback ? "success.main" : "inherit",
                      },
                    }}
                  >
                    <ContentCopy sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                {/* <Tooltip title="Like" arrow>
                  <IconButton
                    size="small"
                    onClick={() => onReaction(message.id, "👍")}
                    sx={{
                      p: 0.75,
                      transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        bgcolor: "success.light",
                        transform: "scale(1.1)",
                        color: "success.main",
                      },
                    }}
                  >
                    <ThumbUp sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Dislike" arrow>
                  <IconButton
                    size="small"
                    onClick={() => onReaction(message.id, "👎")}
                    sx={{
                      p: 0.75,
                      transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        bgcolor: "error.light",
                        transform: "scale(1.1)",
                        color: "error.main",
                      },
                    }}
                  >
                    <ThumbDown sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip> */}
              </Box>
            </Fade>
          </Box>

          {/* Timestamp and Status */}
          <Fade in timeout={600}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: isUser ? "flex-end" : "flex-start",
                gap: 0.5,
                mt: 0.5,
                px: 1,
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  transition: "color 0.2s ease-in-out",
                  "&:hover": {
                    color: "text.primary",
                  },
                }}
              >
                {formatTime(message.timestamp)}
              </Typography>
              {getStatusIcon()}
            </Box>
          </Fade>
        </Box>

        {isUser && (
          <Zoom in timeout={300}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "secondary.main",
                mt: 0.5,
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                "&:hover": {
                  transform: "scale(1.1) rotate(-5deg)",
                  boxShadow: "0 4px 12px rgba(100, 116, 139, 0.3)",
                },
              }}
            >
              <Person sx={{ fontSize: 20 }} />
            </Avatar>
          </Zoom>
        )}
      </Box>
    </Grow>
  );
};
