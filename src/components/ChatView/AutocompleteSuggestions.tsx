import { Box, Chip, IconButton, Tooltip, useTheme } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import PauseIcon from '@mui/icons-material/Pause';
import MicIcon from '@mui/icons-material/Mic';
import { ArrowUp, Mic } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation();

  return (
    <motion.div key="autocomplete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          mr: 1.5,
          ml: { xs: 0, md: 2 },
          pb: 1,
          minHeight: 56,
          bgcolor: 'transparent',
        }}
      >
        {/* Suggestions */}
        {suggestions.length > 0 && !sending && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: { xs: 'nowrap', sm: 'wrap' },
              gap: 1,
              flex: 1,
              overflowX: { xs: 'auto', sm: 'visible' },
              overflowY: 'hidden',
              scrollBehavior: 'smooth',
              WebkitOverflowScrolling: 'touch',

              // Hide scrollbar while maintaining functionality
              '&::-webkit-scrollbar': {
                display: 'none',
              },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none',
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
                  borderRadius: 3,
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  backgroundColor: 'background.default',
                  color: 'text.secondary',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  flexShrink: { xs: 0, sm: 1 },
                  scrollSnapAlign: { xs: 'start', sm: 'none' },
                  // Add left margin only to first chip
                  '&:first-of-type': {
                    ml: { xs: 1.5, sm: 0 },
                  },
                  '&:last-of-type': {
                    mr: { xs: 1, sm: 0 },
                  },

                  '& .MuiChip-label': {
                    px: 1,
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
        <Box sx={{ display: 'flex', alignItems: 'center', backgroundColor: 'transparent' }}>
          <AnimatePresence mode="wait">
            {!text.trim() && !sending ? (
              <motion.div
                key="voice"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Tooltip title={recordingError || t('messageInput.sendVoiceMessage')}>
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
                    aria-label={t('messageInput.startVoiceRecording')}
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
                style={{ backgroundColor: 'transparent' }}
              >
                <IconButton
                  onClick={sending ? onPause : onSend}
                  disabled={!sending && !text.trim()}
                  size="small"
                  sx={{
                    p: 1.25,
                    borderRadius: '50%',
                    backgroundColor: theme => theme.palette.primary.main,
                    color: 'white',
                    transition: 'all 0.2s ease',
                    ':hover': {
                      backgroundColor: theme => theme.palette.primary.dark,
                    },
                  }}
                  aria-label={sending ? t('messageInput.pauseStream') : t('messageInput.sendMessage')}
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
