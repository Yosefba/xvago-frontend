'use client'

import { motion } from 'framer-motion'
import { useRef, useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'

interface TextInputViewProps {
  text: string
  sending: boolean
  onTextChange: (text: string) => void
  onKeyDown: (e: React.KeyboardEvent) => void
  onFocus?: () => void
  onBlur?: () => void
}

export const TextInputView: React.FC<TextInputViewProps> = ({
  text,
  sending,
  onTextChange,
  onKeyDown,
  onFocus,
  onBlur,
}) => {
  const t = useTranslations()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = '0px'
      const scrollHeight = textarea.scrollHeight
      textarea.style.height = scrollHeight + 'px'
    }
  }, [text])

  // Prevent browser's default scroll-to-focus behavior that can cause jank
  const handleFocus = useCallback(
    (e: React.FocusEvent<HTMLTextAreaElement>) => {
      // Use setTimeout to allow the focus to complete, then scroll into view properly
      setTimeout(() => {
        e.target.scrollIntoView({ block: 'end', behavior: 'instant' })
      }, 0)
      onFocus?.()
    },
    [onFocus]
  )

  return (
    <motion.div
      key="input"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full"
    >
      <div className="flex min-h-12">
        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onTextChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={handleFocus}
          onBlur={onBlur}
          disabled={sending}
          placeholder={t('messageInput.placeholder')}
          rows={1}
          className="text-foreground disabled:text-muted-foreground placeholder:text-muted-foreground m-0 box-border max-h-[200px] min-h-12 flex-1 resize-none overflow-auto border-none px-[1.25rem] py-[0.7rem] font-[inherit] text-[0.9rem] leading-6 outline-none sm:text-[1rem]"
        />
      </div>
    </motion.div>
  )
}
