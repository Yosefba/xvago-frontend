'use client'

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { markdownComponents } from '@/components/shared/markdownComponents'

interface LegalMarkdownViewerProps {
  content: string
}

export const LegalMarkdownViewer: React.FC<LegalMarkdownViewerProps> = ({ content }) => {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <article className="prose prose-slate dark:prose-invert max-w-none">
        <ReactMarkdown
          components={markdownComponents}
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
        >
          {content}
        </ReactMarkdown>
      </article>
    </div>
  )
}
