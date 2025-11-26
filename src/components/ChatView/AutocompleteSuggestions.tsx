import { Box, Chip, IconButton, Tooltip, useTheme } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import PauseIcon from '@mui/icons-material/Pause';
import MicIcon from '@mui/icons-material/Mic';
import { ArrowUp, Mic } from 'lucide-react';

interface AutocompleteSuggestionsProps {
  suggestions: string[];
  sending: boolean;
  text: string;
  recordingState: 'idle' | 'recording' | 'processing';
  recordingError?: string | null;
  onSuggestionClick: (suggestion: string) => void;
  onSend: () => void;
  onPause: () => void;
  onVoiceClick: () => void;
}

export const AutocompleteSuggestions: React.FC<AutocompleteSuggestionsProps> = ({
  suggestions,
  sending,
  text,
  recordingState,
  recordingError,
  onSuggestionClick,
  onSend,
  onPause,
  onVoiceClick,
}) => {
  const theme = useTheme();
  return (
    <motion.div key="autocomplete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          pb: 1,
          minHeight: 56,
        }}
      >
        {/* Suggestions */}
        {suggestions.length > 0 && !sending && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 1,
              flex: 1,
            }}
          >
            {suggestions.map((suggestion, index) => (
              <Chip
                key={index}
                label={suggestion}
                size="small"
                onClick={() => onSuggestionClick(suggestion)}
                sx={{
                  height: 32,
                  borderRadius: 2.5,
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  color: 'text.secondary',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                    borderColor: 'primary.main',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  },
                  '& .MuiChip-label': {
                    px: 2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  },
                }}
              />
            ))}
          </Box>
        )}

        {/* Spacer when no suggestions */}
        {(suggestions.length === 0 || sending) && <Box sx={{ flex: 1 }} />}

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
                      borderRadius: '50%',
                      color: 'text.secondary',
                      transition: 'background-color 0.2s ease',

                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.06)',
                      },
                    }}
                    aria-label="Start voice recording"
                  >
                    <Mic size={20} color={theme.palette.text.secondary} />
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
                    borderRadius: '50%',
                    backgroundColor: t => t.palette.primary.main,
                    color: 'white',
                    transition: 'all 0.2s ease',
                    ':hover': {
                      backgroundColor: t => t.palette.primary.dark,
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
