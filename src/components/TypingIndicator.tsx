import React from 'react';
import { Box, Paper, Avatar, Fade, Zoom } from '@mui/material';
import { SmartToy } from '@mui/icons-material';

export const TypingIndicator: React.FC = () => {
  return (
    <Fade in timeout={300}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'flex-start',
          gap: 1.5,
          mb: 3,
          px: 1,
        }}
      >
        <Zoom in timeout={400}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: 'primary.main',
              mt: 0.5,
              animation: 'breathe 2s ease-in-out infinite',
              '@keyframes breathe': {
                '0%, 100%': {
                  transform: 'scale(1)',
                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.2)',
                },
                '50%': {
                  transform: 'scale(1.05)',
                  boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
                },
              },
            }}
          >
            <SmartToy sx={{ fontSize: 20 }} />
          </Avatar>
        </Zoom>

        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            bgcolor: 'background.paper',
            borderRadius: 3,
            borderTopLeftRadius: 0.5,
            minWidth: 100,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
            animation: 'pulse 1.5s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': {
                transform: 'scale(1)',
                opacity: 1,
              },
              '50%': {
                transform: 'scale(1.02)',
                opacity: 0.9,
              },
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              justifyContent: 'center',
            }}
          >
            {[0, 1, 2].map((index) => (
              <Box
                key={index}
                sx={{
                  width: 8,
                  height: 8,
                  bgcolor: 'primary.main',
                  borderRadius: '50%',
                  animation: 'typing 1.4s ease-in-out infinite',
                  animationDelay: `${index * 0.2}s`,
                  '@keyframes typing': {
                    '0%, 60%, 100%': {
                      transform: 'translateY(0) scale(1)',
                      opacity: 0.4,
                    },
                    '30%': {
                      transform: 'translateY(-12px) scale(1.2)',
                      opacity: 1,
                    },
                  },
                }}
              />
            ))}
          </Box>
        </Paper>
      </Box>
    </Fade>
  );
};