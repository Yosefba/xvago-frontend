'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useRouter, useParams } from 'next/navigation';
import { chatApi } from '../../lib/api/chat';
import { useChat } from '../../contexts/ChatContext';
import { Message, MessageStatus } from '../../types/chat';
import { CustomAssistantMessage } from './CustomAssistantMessage';
import { StatusIndicator } from './StatusIndicator';
import { markdownComponents } from './Markdown';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Check, Copy, MessageCirclePlus } from 'lucide-react';

const MessageList = React.memo(({ messages, loading }: { messages: Message[]; loading: boolean }) => {
  const endRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const params = useParams();
  const chatId = params?.chatId as string | undefined;
  const locale = (params?.locale as string) || 'en';

  const { patchMessage, appendMessages, setChats } = useChat();
  const [resuming, setResuming] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'instant' });
  }, [messages, loading]);

  const handleContinue = async (message: Message) => {
    if (!chatId || resuming) return;
    setResuming(message.id);
    let buffer = message.content || '';

    try {
      await chatApi.resumeStream(
        chatId,
        (chunk: string) => {
          buffer += chunk;
          patchMessage(message.id, { content: buffer });
        },
        customData => appendMessages([customData]),
        title => setChats(prev => prev.map(c => (c.id === chatId ? { ...c, title } : c))),
      );
      patchMessage(message.id, { status: MessageStatus.COMPLETED });
    } catch (e) {
      console.error('❌ Resume error', e);
    } finally {
      setResuming(null);
    }
  };

  const handleCopy = async (message: Message) => {
    const textToCopy = typeof message.content === 'string' ? message.content : JSON.stringify(message.content);
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        // Fallback for browsers that don't support clipboard API
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="relative flex grow flex-col items-center">
      <div className="flex w-full max-w-3xl grow flex-col gap-2 pb-4">
        {messages.map((msg, index) => {
          const key = msg.id ?? index;
          const isUser = msg.role === 'user';
          const isAssistant = msg.role === 'assistant';

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full"
            >
              <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div
                  className="flex flex-col"
                  style={{
                    maxWidth: isUser ? '75%' : '100%',
                    width: isUser ? 'auto' : '100%',
                  }}
                >
                  <div
                    className={`text-foreground rounded-2xl px-3 py-2 wrap-break-word whitespace-pre-wrap ${msg.role === 'user' ? 'bg-primary/20 dark:bg-primary/30' : 'bg-transparent'}`}
                  >
                    {/* Show status indicator for streaming assistant messages */}
                    <AnimatePresence mode="wait">
                      {isAssistant && msg.streamStatus && !msg.content && (
                        <StatusIndicator status={msg.streamStatus.status} message={msg.streamStatus.message} />
                      )}
                    </AnimatePresence>

                    {msg.content && typeof msg.content === 'object' && msg.content !== null && CustomAssistantMessage(msg)}
                    {msg.content && typeof msg.content === 'string' && (
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </div>

                  {isUser && (
                    <div className="mt-0.5 flex justify-end">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopy(msg)}
                              className="h-auto px-1.5 py-0.5 opacity-50 transition-opacity hover:opacity-70"
                            >
                              {copiedId === msg.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="bottom">
                            <p>Copy</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        <div ref={endRef} />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{
          opacity: messages?.length > 0 ? 1 : 0,
          scale: messages?.length > 0 ? 1 : 0.95,
        }}
        transition={{
          duration: messages?.length > 0 ? 0.6 : 0.1,
          ease: 'easeOut',
        }}
      >
        <Button
          onClick={() => router.push(`/${locale}/`)}
          variant="secondary"
          size="sm"
          className="mb-4 h-9 rounded-xl border px-2 font-medium shadow-sm"
        >
          <MessageCirclePlus className="mr-1 h-4 w-4" />
          New chat
        </Button>
      </motion.div>
    </div>
  );
});

export default MessageList;
