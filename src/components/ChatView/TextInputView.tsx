import { IconButton, Box, Tooltip } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import PauseIcon from '@mui/icons-material/Pause';
import MicIcon from '@mui/icons-material/Mic';
import { ArrowUp } from 'lucide-react';

interface TextInputViewProps {
  text: string;
  sending: boolean;
  recordingState: 'idle' | 'recording' | 'processing';
  recordingError?: string | null;
  onTextChange: (text: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onSend: () => void;
  onPause: () => void;
  onVoiceClick: () => void;
}

export const TextInputView: React.FC<TextInputViewProps> = ({
  text,
  sending,
  recordingState,
  recordingError,
  onTextChange,
  onKeyDown,
  onSend,
  onPause,
  onVoiceClick,
}) => {
  return (
    <motion.div
      key="input"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ width: '100%' }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: { xs: 0.75, sm: 1 },
          p: { xs: 1, sm: 1 },
          minHeight: { xs: 52, sm: 56 },
        }}
      >
        {/* Text Input */}
        <Box
          component="textarea"
          value={text}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onTextChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={sending}
          placeholder="Message Xvago"
          sx={{
            flex: 1,
            minHeight: { xs: 36, sm: 40 },
            maxHeight: { xs: 120, sm: 128 },
            resize: 'none',
            backgroundColor: 'transparent',
            outline: 'none',
            border: 'none',
            color: 'text.primary',
            fontSize: { xs: '0.9rem', sm: '0.95rem' },
            lineHeight: 1.5,
            py: { xs: 0.75, sm: 1 },
            px: { xs: 0.5, sm: 1 },
            fontFamily: 'inherit',
            overflow: 'auto',
            '&::placeholder': {
              color: 'text.disabled',
              opacity: 0.6,
            },
            '&:disabled': {
              color: 'text.disabled',
            },
          }}
        />

        {/* Voice/Send Button */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AnimatePresence mode="wait">
            {!text.trim() && !sending ? (
              <motion.div
                key="voice"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Tooltip title={recordingError || 'Send voice message'}>
                  <IconButton
                    onClick={onVoiceClick}
                    disabled={recordingState === 'processing'}
                    size="small"
                    sx={{
                      p: 1.25,
                      borderRadius: '12px',
                      color: 'text.secondary',
                      transition: 'background-color 0.2s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.06)',
                      },
                    }}
                    aria-label="Start voice recording"
                  >
                    <MicIcon sx={{ width: 20, height: 20 }} />
                  </IconButton>
                </Tooltip>
              </motion.div>
            ) : (
              <motion.div
                key="send"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <IconButton
                  onClick={sending ? onPause : onSend}
                  disabled={!sending && !text.trim()}
                  size="small"
                  sx={{
                    p: 1.25,
                    borderRadius: '12px',
                    backgroundColor: sending || text.trim() ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.3)',
                    color: 'white',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: sending || text.trim() ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.3)',
                      transform: 'scale(1.05)',
                    },
                    '&:active': {
                      transform: 'scale(0.95)',
                    },
                    '&.Mui-disabled': {
                      backgroundColor: 'rgba(0, 0, 0, 0.3)',
                      color: 'white',
                    },
                  }}
                  aria-label={sending ? 'Pause stream' : 'Send message'}
                >
                  {sending ? <PauseIcon sx={{ width: 20, height: 20 }} /> : <ArrowUp size={20} />}
                </IconButton>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </Box>
    </motion.div>
  );
};
