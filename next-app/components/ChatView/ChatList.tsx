'use client';

import React from 'react';
import { Box } from '@mui/material';

interface ChatListProps {
  isExpanded: boolean;
  onChatSelect?: () => void;
}

// TODO: Port full ChatList from src/components/ChatView/ChatList.tsx
// This component requires ChatContext to be ported first
export const ChatList: React.FC<ChatListProps> = ({ isExpanded, onChatSelect }) => {
  return (
    <Box sx={{ flex: 1, overflow: 'auto' }}>
      {/* ChatList will be implemented when ChatContext is ported */}
    </Box>
  );
};
