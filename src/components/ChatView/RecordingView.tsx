import { IconButton, Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import CloseIcon from '@mui/icons-material/Close';
import { ArrowUp } from 'lucide-react';

interface RecordingViewProps {
  recordingDuration: number;
  onCancel: () => void;
  onSend: () => void;
}

export const RecordingView: React.FC<RecordingViewProps> = ({ recordingDuration, onCancel, onSend }) => {
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div key="recording" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 0.75, sm: 1 },
          p: { xs: 1.5, sm: 2 },
          minHeight: { xs: 52, sm: 56 },
        }}
      >
        {/* Cancel Button */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: 1,
            opacity: 1,
            transition: {
              type: 'spring',
              stiffness: 300,
              damping: 25,
              delay: 0.05,
            },
          }}
        >
          <IconButton
            onClick={onCancel}
            size="small"
            sx={{
              p: 1,
              borderRadius: 3,
              color: 'text.secondary',
              transition: 'background-color 0.2s ease',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.06)',
              },
            }}
            aria-label="Cancel recording"
          >
            <CloseIcon sx={{ width: 20, height: 20 }} />
          </IconButton>
        </motion.div>

        {/* Recording Waveform Indicator */}
        <Box
          component={motion.div}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: { xs: '4px', sm: '6px' },
            px: 0.5,
            overflow: 'hidden',
          }}
        >
          {/* Responsive waveform bars - fewer on mobile */}
          {[...Array(20)].map((_, i) => (
            <Box
              key={i}
              component={motion.div}
              animate={{
                height: [8, Math.random() * 24 + 8, 8],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.05,
                ease: 'easeInOut',
              }}
              sx={{
                width: '3px',
                height: 8,
                backgroundColor: '#ef4444',
                borderRadius: '9999px',
                display: {
                  xs: i >= 10 ? 'none' : 'block',
                  sm: i >= 15 ? 'none' : 'block',
                  md: 'block',
                },
              }}
            />
          ))}
          <Typography
            sx={{
              ml: { xs: 0.5, sm: 1 },
              fontSize: { xs: '0.8125rem', sm: '0.875rem' },
              color: 'text.secondary',
              minWidth: { xs: 35, sm: 40 },
              flexShrink: 0,
            }}
          >
            {formatDuration(recordingDuration)}
          </Typography>
        </Box>

        {/* Send Button */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: 1,
            opacity: 1,
            transition: {
              type: 'spring',
              stiffness: 300,
              damping: 25,
              delay: 0.05,
            },
          }}
        >
          <IconButton
            onClick={onSend}
            size="small"
            sx={{
              p: 1,
              borderRadius: 3,
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              color: 'white',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                transform: 'scale(1.05)',
              },
              '&:active': {
                transform: 'scale(0.95)',
              },
            }}
            aria-label="Send voice message"
          >
            <ArrowUp size={20} />
          </IconButton>
        </motion.div>
      </Box>
    </motion.div>
  );
};
