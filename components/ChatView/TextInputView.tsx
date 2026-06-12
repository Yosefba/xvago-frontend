'use client'

import { useRef, useEffect } from 'react'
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
  const placeholder = t('messageInput.placeholder')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = '0px'
      const scrollHeight = textarea.scrollHeight
      textarea.style.height = scrollHeight + 'px'
    }
  }, [text])

  return (
    <div className="w-full">
      <div className="relative flex min-h-14">
        {!text ? (
          <div
            className="text-muted-foreground pointer-events-none absolute inset-x-4 top-3.5 truncate text-[0.9rem] leading-6 sm:text-[0.95rem]"
            aria-hidden="true"
          >
            {placeholder}
          </div>
        ) : null}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onTextChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          disabled={sending}
          aria-label={placeholder}
          placeholder=""
          rows={1}
          className={`text-foreground disabled:text-muted-foreground m-0 box-border max-h-[200px] min-h-14 flex-1 resize-none border-none bg-transparent px-4 py-3.5 font-[inherit] text-[0.9rem] leading-6 outline-none sm:text-[0.95rem] ${
            text ? 'overflow-y-auto' : 'overflow-hidden'
          }`}
        />
      </div>
    </div>
  )
}
