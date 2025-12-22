'use client'

import { Components } from 'react-markdown'
import { cn } from '@/lib/utils'

export const markdownComponents: Components = {
  // Paragraphs
  p: ({ children }) => {
    return (
      <p className="text-foreground text-base leading-[1.7] font-[450] last:mb-0">{children}</p>
    )
  },

  // Headings
  h1: ({ children }) => (
    <h1 className="text-foreground mt-6 mb-3 text-2xl font-semibold tracking-[-0.02em] sm:mt-8 sm:mb-4 sm:text-[1.75rem] md:text-[1.875rem]">
      {children}
    </h1>
  ),

  h2: ({ children }) => (
    <h2 className="text-foreground mt-5 mb-2.5 text-xl font-semibold tracking-[-0.01em] sm:mt-7 sm:mb-3.5 sm:text-[1.375rem] md:text-2xl">
      {children}
    </h2>
  ),

  h3: ({ children }) => (
    <h3 className="text-foreground mb-4 text-lg font-semibold sm:text-xl">{children}</h3>
  ),

  h4: ({ children }) => (
    <h4 className="text-foreground mt-3.5 mb-4 text-[1.05rem] font-semibold sm:mt-5 sm:mb-5 sm:text-[1.1rem]">
      {children}
    </h4>
  ),

  h5: ({ children }) => (
    <h5 className="text-foreground mt-3 mb-3 text-[0.95rem] font-semibold sm:mt-4 sm:mb-4 sm:text-base">
      {children}
    </h5>
  ),

  h6: ({ children }) => (
    <h6 className="text-muted-foreground mt-3 mb-3 text-sm font-semibold sm:mt-4 sm:mb-4 sm:text-[0.9rem]">
      {children}
    </h6>
  ),

  // Code blocks
  code: ({
    inline,
    children,
    className,
    ...props
  }: {
    inline?: boolean
    children?: React.ReactNode
    className?: string
  }) => {
    const language = className?.replace('language-', '') || ''

    return inline ? (
      <code
        className="bg-muted text-foreground rounded-md px-1 py-0.5 font-mono text-[0.825em] font-medium break-words sm:px-1.5 sm:text-[0.875em]"
        {...props}
      >
        {children}
      </code>
    ) : (
      <div className="-mx-2 my-3 sm:mx-0 sm:my-4">
        {language && (
          <div className="bg-muted text-muted-foreground rounded-t-none px-3 py-1 font-mono text-[0.7rem] tracking-wider uppercase sm:rounded-t-md sm:px-4 sm:py-1.5 sm:text-xs">
            {language}
          </div>
        )}
        <pre
          className={cn(
            'bg-muted text-foreground max-w-full overflow-auto p-3 font-mono text-sm leading-[1.7] sm:p-4 sm:text-[0.875rem]',
            language ? 'rounded-none sm:rounded-b-md' : 'rounded-none sm:rounded-md'
          )}
        >
          <code {...props}>{children}</code>
        </pre>
      </div>
    )
  },

  // Lists
  ul: ({ children }) => (
    <ul className="[&_li]:marker:text-muted-foreground pl-5 sm:pl-6 [&_li]:text-sm [&_li]:leading-[1.7] sm:[&_li]:text-[0.95rem] [&_ul]:mt-0.5">
      {children}
    </ul>
  ),

  ol: ({ children }) => (
    <ol className="[&_li]:marker:text-muted-foreground my-4 pl-5 sm:my-6 sm:pl-6 [&_li]:mb-2 [&_li]:text-sm [&_li]:leading-[1.7] [&_li]:marker:font-semibold sm:[&_li]:text-[0.95rem] [&_ol]:mt-0.5">
      {children}
    </ol>
  ),

  li: ({ children }) => <li className="[&>p]:mb-2">{children}</li>,

  // Links
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary font-medium break-words underline decoration-transparent transition-all duration-200 hover:decoration-current hover:opacity-80"
    >
      {children}
    </a>
  ),

  // Blockquotes
  blockquote: ({ children }) => (
    <blockquote className="border-border bg-muted text-muted-foreground my-3 mr-0 ml-0 rounded-r-md border-l-2 py-2 pr-3 pl-3 text-sm sm:my-4 sm:border-l-[3px] sm:py-2.5 sm:pr-4 sm:pl-5 sm:text-[0.95rem] [&_p]:mb-4 [&_p:last-child]:mb-0">
      {children}
    </blockquote>
  ),

  // Horizontal rule
  hr: () => <hr className="border-border my-4 border-t border-none" />,

  // Tables
  table: ({ children }) => (
    <div className="border-border [&::-webkit-scrollbar-thumb]:bg-muted-foreground/30 w-full touch-pan-x overflow-x-auto rounded-none border-0 sm:rounded-md sm:border [&::-webkit-scrollbar]:h-1 sm:[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-track]:bg-transparent">
      <table className="w-max min-w-full border-collapse text-xs sm:text-sm">{children}</table>
    </div>
  ),

  thead: ({ children }) => <thead className="bg-muted">{children}</thead>,

  tbody: ({ children }) => <tbody>{children}</tbody>,

  tr: ({ children }) => (
    <tr className="[&:not(:last-child)]:border-border hover:bg-muted [&:not(:last-child)]:border-b">
      {children}
    </tr>
  ),

  th: ({ children }) => (
    <th className="text-foreground border-border border-b-2 px-2 py-2 text-left font-semibold whitespace-nowrap sm:px-4 sm:py-3 sm:whitespace-normal">
      {children}
    </th>
  ),

  td: ({ children }) => (
    <td className="text-foreground px-2 py-2 leading-[1.6] sm:px-4 sm:py-3">{children}</td>
  ),

  // Images
  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt}
      className="my-3 block h-auto w-[calc(100%+32px)] max-w-full rounded-none sm:my-4 sm:w-auto sm:rounded-md"
    />
  ),

  // Strong/Bold
  strong: ({ children }) => <strong className="text-foreground font-semibold">{children}</strong>,

  // Emphasis/Italic
  em: ({ children }) => <em className="italic">{children}</em>,

  // Deleted text
  del: ({ children }) => <del className="text-muted-foreground line-through">{children}</del>,
}
