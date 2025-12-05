'use client';

import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import { useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';

interface TextInputViewProps {
  text: string;
  sending: boolean;
  onTextChange: (text: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export const TextInputView: React.FC<TextInputViewProps> = ({ text, sending, onTextChange, onKeyDown }) => {
  const t = useTranslations();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = '0px';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = scrollHeight + 'px';
    }
  }, [text]);

  return (
    <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          minHeight: 48,
        }}
      >
        {/* Text Input */}
        <Box
          component="textarea"
          ref={textareaRef}
          value={text}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onTextChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={sending}
          placeholder={t('messageInput.placeholder')}
          rows={1}
          sx={{
            flex: 1,
            minHeight: 48,
            maxHeight: 200,
            resize: 'none',
            outline: 'none',
            border: 'none',
            color: 'text.primary',
            fontSize: { xs: '0.9rem', sm: '0.95rem' },
            lineHeight: 1.5,
            py: { xs: 1.4, sm: 1.4 },
            px: 2.5,
            fontFamily: 'inherit',
            overflow: 'auto',
            boxSizing: 'border-box',
            m: 0,
            '&:disabled': {
              color: 'text.disabled',
            },
          }}
        />
      </Box>
    </motion.div>
  );
};
