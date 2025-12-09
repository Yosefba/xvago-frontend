'use client';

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
    <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
      <div className="flex min-h-12">
        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onTextChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={sending}
          placeholder={t('messageInput.placeholder')}
          rows={1}
          className="flex-1 min-h-12 max-h-[200px] resize-none outline-none border-none text-foreground text-[0.9rem] sm:text-[0.95rem] leading-6 py-[0.7rem] px-[1.25rem] font-[inherit] overflow-auto box-border m-0 disabled:text-muted-foreground"
        />
      </div>
    </motion.div>
  );
};
