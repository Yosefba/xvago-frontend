import React from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import { motion } from 'framer-motion';
import PsychologyIcon from '@mui/icons-material/Psychology';
import SearchIcon from '@mui/icons-material/Search';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SettingsIcon from '@mui/icons-material/Settings';

interface StatusIndicatorProps {
  status: 'thinking' | 'searching' | 'analyzing' | 'processing';
  message?: string;
}

const statusConfig = {
  thinking: {
    icon: PsychologyIcon,
    defaultMessage: 'Thinking...',
    color: '#1976d2',
  },
  searching: {
    icon: SearchIcon,
    defaultMessage: 'Searching...',
    color: '#2e7d32',
  },
  analyzing: {
    icon: AnalyticsIcon,
    defaultMessage: 'Analyzing results...',
    color: '#ed6c02',
  },
  processing: {
    icon: SettingsIcon,
    defaultMessage: 'Processing...',
    color: '#9c27b0',
  },
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, message }) => {
  const config = statusConfig[status];
  const Icon = config.icon;
  const displayMessage = message || config.defaultMessage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          borderRadius: 2,
          bgcolor: 'background.paper',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <CircularProgress
            size={24}
            thickness={2}
            sx={{
              color: config.color,
              position: 'absolute',
            }}
          />
          <Icon
            sx={{
              fontSize: 16,
              color: config.color,
            }}
          />
        </Box>
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontStyle: 'italic',
          }}
        >
          {displayMessage}
        </Typography>
      </Box>
    </motion.div>
  );
};
