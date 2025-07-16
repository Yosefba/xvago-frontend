import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  AppBar,
  Toolbar,
  Fade,
  Slide,
  Zoom,
} from '@mui/material';
import { Delete, SmartToy, KeyboardArrowDown } from '@mui/icons-material';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatInput } from './ChatInput';
import { useChat } from '../hooks/useChat';

export const ChatInterface: React.FC = () => {
  const {
    messages,
    isTyping,
    error,
    sendMessage,
    retryLastMessage,
    addReaction,
    copyToClipboard,
    clearHistory,
  } = useChat();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ 
      behavior: smooth ? 'smooth' : 'auto',
      block: 'end',
    });
  };

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      const nearBottom = distanceFromBottom < 100;
      
      setIsNearBottom(nearBottom);
      setShowScrollButton(!nearBottom && messages.length > 3);
    }
  };

  useEffect(() => {
    if (isNearBottom) {
      scrollToBottom();
    }
  }, [messages, isTyping, isNearBottom]);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const handleClearHistory = () => {
    // Add a subtle delay to show the button press animation
    setTimeout(() => {
      clearHistory();
    }, 150);
  };

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        overflow: 'hidden',
      }}
    >
      {/* Header with slide-in animation */}
      <Slide direction="down" in timeout={600}>
        <AppBar 
          position="static" 
          elevation={0} 
          sx={{ 
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
            <Zoom in timeout={800}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'scale(1.05) rotate(5deg)',
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                    },
                  }}
                >
                  <SmartToy sx={{ fontSize: 24 }} />
                </Box>
                <Typography 
                  variant="h6" 
                  color="text.primary" 
                  fontWeight={600}
                  sx={{
                    background: 'linear-gradient(45deg, #2563eb 30%, #3b82f6 90%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  AI Assistant
                </Typography>
              </Box>
            </Zoom>
            
            <Fade in timeout={1000}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      color: 'text.primary',
                    },
                  }}
                >
                  {messages.length} messages
                </Typography>
                <Tooltip title="Clear chat history" arrow>
                  <span>
                    <IconButton
                      onClick={handleClearHistory}
                      disabled={messages.length === 0}
                      size="small"
                      sx={{
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover:not(:disabled)': {
                          color: 'error.main',
                          transform: 'scale(1.1) rotate(-10deg)',
                          bgcolor: 'error.light',
                          '& .MuiSvgIcon-root': {
                            filter: 'drop-shadow(0 2px 4px rgba(220, 38, 38, 0.3))',
                          },
                        },
                        '&:active:not(:disabled)': {
                          transform: 'scale(0.95)',
                        },
                        '&:disabled': {
                          opacity: 0.3,
                        },
                      }}
                    >
                      <Delete />
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>
            </Fade>
          </Toolbar>
        </AppBar>
      </Slide>

      {/* Chat Messages Container */}
      <Box
        ref={chatContainerRef}
        sx={{
          flex: 1,
          overflow: 'auto',
          px: 2,
          py: 3,
          position: 'relative',
          '&::-webkit-scrollbar': {
            width: 8,
          },
          '&::-webkit-scrollbar-track': {
            bgcolor: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'divider',
            borderRadius: 4,
            transition: 'background-color 0.2s ease-in-out',
            '&:hover': {
              bgcolor: 'text.secondary',
            },
          },
        }}
      >
        {messages.length === 0 ? (
          <Fade in timeout={800}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                textAlign: 'center',
                gap: 3,
              }}
            >
              <Zoom in timeout={1000}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: '50%',
                    bgcolor: 'primary.light',
                    color: 'primary.contrastText',
                    animation: 'float 3s ease-in-out infinite',
                    '@keyframes float': {
                      '0%, 100%': {
                        transform: 'translateY(0px)',
                      },
                      '50%': {
                        transform: 'translateY(-10px)',
                      },
                    },
                  }}
                >
                  <SmartToy sx={{ fontSize: 48 }} />
                </Box>
              </Zoom>
              
              <Slide direction="up" in timeout={1200}>
                <Box>
                  <Typography 
                    variant="h5" 
                    color="text.primary" 
                    fontWeight={600}
                    sx={{ mb: 1 }}
                  >
                    Welcome to Structura AI
                  </Typography>
                  <Typography 
                    variant="body1" 
                    color="text.secondary" 
                    maxWidth={400}
                    sx={{ lineHeight: 1.6 }}
                  >
                    Describe your manufacturing scenario, and I'll structure the data for analysis.
                  </Typography>
                </Box>
              </Slide>
            </Box>
          </Fade>
        ) : (
          <>
            {messages.map((message, index) => (
              <Slide
                key={message.id}
                direction={message.sender === 'user' ? 'left' : 'right'}
                in
                timeout={{
                  enter: 400 + index * 100,
                  exit: 200,
                }}
                style={{
                  transitionDelay: `${index * 50}ms`,
                }}
              >
                <div>
                  <MessageBubble
                    message={message}
                    onReaction={addReaction}
                    onCopy={copyToClipboard}
                  />
                </div>
              </Slide>
            ))}
            {isTyping && (
              <Slide direction="right" in timeout={300}>
                <div>
                  <TypingIndicator />
                </div>
              </Slide>
            )}
            <div ref={messagesEndRef} />
          </>
        )}

        {/* Scroll to bottom button */}
        <Zoom in={showScrollButton} timeout={200}>
          <Box
            sx={{
              position: 'absolute',
              bottom: 16,
              right: 16,
              zIndex: 1,
            }}
          >
            <IconButton
              onClick={() => scrollToBottom()}
              sx={{
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: 'primary.dark',
                  transform: 'scale(1.1) translateY(-2px)',
                  boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)',
                },
                '&:active': {
                  transform: 'scale(0.95)',
                },
              }}
            >
              <KeyboardArrowDown />
            </IconButton>
          </Box>
        </Zoom>
      </Box>

      {/* Chat Input with slide-up animation */}
      <Slide direction="up" in timeout={600}>
        <Box>
          <ChatInput
            onSendMessage={sendMessage}
            onRetry={error ? retryLastMessage : undefined}
            disabled={isTyping}
            loading={isTyping}
            hasError={!!error}
          />
        </Box>
      </Slide>
    </Box>
  );
};