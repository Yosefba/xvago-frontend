import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Paper,
  Tooltip,
  CircularProgress,
  Zoom,
  Fade,
} from '@mui/material';
import { Send, Refresh } from '@mui/icons-material';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  onRetry?: () => void;
  disabled?: boolean;
  loading?: boolean;
  hasError?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onRetry,
  disabled = false,
  loading = false,
  hasError = false,
}) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textFieldRef.current) {
      textFieldRef.current.focus();
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        bgcolor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        ...(isFocused && {
          borderColor: 'primary.main',
          boxShadow: '0 -4px 12px rgba(37, 99, 235, 0.1)',
        }),
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1.5,
        }}
      >
        <TextField
          ref={textFieldRef}
          fullWidth
          multiline
          maxRows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Type your message here..."
          disabled={disabled}
          variant="outlined"
          size="medium"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              bgcolor: 'background.default',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                bgcolor: 'grey.50',
              },
              '&.Mui-focused': {
                bgcolor: 'background.paper',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(37, 99, 235, 0.15)',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderWidth: 2,
                },
              },
            },
            '& .MuiInputBase-input': {
              fontSize: '1rem',
              lineHeight: 1.5,
            },
          }}
        />

        {hasError && onRetry && (
          <Zoom in timeout={200}>
            <Tooltip title="Retry last message" arrow>
              <IconButton
                onClick={onRetry}
                color="error"
                sx={{
                  p: 1.5,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'scale(1.1) rotate(180deg)',
                    bgcolor: 'error.light',
                    boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
                  },
                  '&:active': {
                    transform: 'scale(0.95)',
                  },
                }}
              >
                <Refresh />
              </IconButton>
            </Tooltip>
          </Zoom>
        )}

        <Tooltip title="Send message" arrow>
          <span>
            <IconButton
              type="submit"
              disabled={!message.trim() || disabled}
              color="primary"
              sx={{
                p: 1.5,
                bgcolor: message.trim() && !disabled ? 'primary.main' : 'transparent',
                color: message.trim() && !disabled ? 'primary.contrastText' : 'text.disabled',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover:not(:disabled)': {
                  bgcolor: 'primary.dark',
                  transform: 'scale(1.1) translateY(-2px)',
                  boxShadow: '0 8px 20px rgba(37, 99, 235, 0.4)',
                },
                '&:active:not(:disabled)': {
                  transform: 'scale(0.95)',
                },
                '&:disabled': {
                  opacity: 0.4,
                  cursor: 'not-allowed',
                },
              }}
            >
              {loading ? (
                <Fade in timeout={200}>
                  <CircularProgress 
                    size={24} 
                    color="inherit"
                    sx={{
                      animation: 'spin 1s linear infinite',
                      '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' },
                      },
                    }}
                  />
                </Fade>
              ) : (
                <Zoom in={!loading} timeout={200}>
                  <Send 
                    sx={{
                      transition: 'transform 0.2s ease-in-out',
                      ...(message.trim() && !disabled && {
                        transform: 'translateX(2px)',
                      }),
                    }}
                  />
                </Zoom>
              )}
            </IconButton>
          </span>
        </Tooltip>
      </Box>
    </Paper>
  );
};