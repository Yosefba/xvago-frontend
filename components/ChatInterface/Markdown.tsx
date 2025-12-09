'use client';

import { Components } from 'react-markdown';
import { cn } from '@/lib/utils';

export const markdownComponents: Components = {
  // Paragraphs
  p: ({ children }) => {
    return (
      <p className="leading-[1.7] text-foreground font-[450] text-base last:mb-0">
        {children}
      </p>
    );
  },

  // Headings
  h1: ({ children }) => (
    <h1 className="mt-6 sm:mt-8 mb-3 sm:mb-4 font-semibold text-2xl sm:text-[1.75rem] md:text-[1.875rem] text-foreground tracking-[-0.02em]">
      {children}
    </h1>
  ),

  h2: ({ children }) => (
    <h2 className="mt-5 sm:mt-7 mb-2.5 sm:mb-3.5 font-semibold text-xl sm:text-[1.375rem] md:text-2xl text-foreground tracking-[-0.01em]">
      {children}
    </h2>
  ),

  h3: ({ children }) => (
    <h3 className="mb-4 font-semibold text-lg sm:text-xl text-foreground">
      {children}
    </h3>
  ),

  h4: ({ children }) => (
    <h4 className="mt-3.5 sm:mt-5 mb-4 sm:mb-5 font-semibold text-[1.05rem] sm:text-[1.1rem] text-foreground">
      {children}
    </h4>
  ),

  h5: ({ children }) => (
    <h5 className="mt-3 sm:mt-4 mb-3 sm:mb-4 font-semibold text-[0.95rem] sm:text-base text-foreground">
      {children}
    </h5>
  ),

  h6: ({ children }) => (
    <h6 className="mt-3 sm:mt-4 mb-3 sm:mb-4 font-semibold text-sm sm:text-[0.9rem] text-muted-foreground">
      {children}
    </h6>
  ),

  // Code blocks
  code: ({ inline, children, className, ...props }: { inline?: boolean; children?: React.ReactNode; className?: string }) => {
    const language = className?.replace('language-', '') || '';

    return inline ? (
      <code
        className="bg-muted text-foreground px-1 sm:px-1.5 py-0.5 rounded-md text-[0.825em] sm:text-[0.875em] font-mono font-medium break-words"
        {...props}
      >
        {children}
      </code>
    ) : (
      <div className="my-3 sm:my-4 -mx-2 sm:mx-0">
        {language && (
          <div className="bg-muted text-muted-foreground px-3 sm:px-4 py-1 sm:py-1.5 text-[0.7rem] sm:text-xs font-mono rounded-t-none sm:rounded-t-md uppercase tracking-wider">
            {language}
          </div>
        )}
        <pre
          className={cn(
            'bg-muted text-foreground p-3 sm:p-4 overflow-auto text-sm sm:text-[0.875rem] leading-[1.7] font-mono max-w-full',
            language ? 'rounded-none sm:rounded-b-md' : 'rounded-none sm:rounded-md'
          )}
        >
          <code {...props}>{children}</code>
        </pre>
      </div>
    );
  },

  // Lists
  ul: ({ children }) => (
    <ul className="pl-5 sm:pl-6 [&_li]:leading-[1.7] [&_li]:text-sm sm:[&_li]:text-[0.95rem] [&_li]:marker:text-muted-foreground [&_ul]:mt-0.5">
      {children}
    </ul>
  ),

  ol: ({ children }) => (
    <ol className="pl-5 sm:pl-6 my-4 sm:my-6 [&_li]:mb-2 [&_li]:leading-[1.7] [&_li]:text-sm sm:[&_li]:text-[0.95rem] [&_li]:marker:text-muted-foreground [&_li]:marker:font-semibold [&_ol]:mt-0.5">
      {children}
    </ol>
  ),

  li: ({ children }) => (
    <li className="[&>p]:mb-2">
      {children}
    </li>
  ),

  // Links
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary underline decoration-transparent transition-all duration-200 font-medium break-words hover:decoration-current hover:opacity-80"
    >
      {children}
    </a>
  ),

  // Blockquotes
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 sm:border-l-[3px] border-border bg-muted pl-3 sm:pl-5 pr-3 sm:pr-4 py-2 sm:py-2.5 my-3 sm:my-4 ml-0 mr-0 text-muted-foreground rounded-r-md text-sm sm:text-[0.95rem] [&_p]:mb-4 [&_p:last-child]:mb-0">
      {children}
    </blockquote>
  ),

  // Horizontal rule
  hr: () => (
    <hr className="border-none border-t border-border my-4" />
  ),

  // Tables
  table: ({ children }) => (
    <div className="w-full overflow-x-auto rounded-none sm:rounded-md border-0 sm:border border-border touch-pan-x [&::-webkit-scrollbar]:h-1 sm:[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-muted-foreground/30 [&::-webkit-scrollbar-thumb]:rounded">
      <table className="w-max min-w-full border-collapse text-xs sm:text-sm">
        {children}
      </table>
    </div>
  ),

  thead: ({ children }) => (
    <thead className="bg-muted">
      {children}
    </thead>
  ),

  tbody: ({ children }) => <tbody>{children}</tbody>,

  tr: ({ children }) => (
    <tr className="[&:not(:last-child)]:border-b [&:not(:last-child)]:border-border hover:bg-muted">
      {children}
    </tr>
  ),

  th: ({ children }) => (
    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-foreground border-b-2 border-border whitespace-nowrap sm:whitespace-normal">
      {children}
    </th>
  ),

  td: ({ children }) => (
    <td className="px-2 sm:px-4 py-2 sm:py-3 text-foreground leading-[1.6]">
      {children}
    </td>
  ),

  // Images
  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt}
      className="max-w-full h-auto rounded-none sm:rounded-md my-3 sm:my-4 block w-[calc(100%+32px)] sm:w-auto"
    />
  ),

  // Strong/Bold
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">
      {children}
    </strong>
  ),

  // Emphasis/Italic
  em: ({ children }) => (
    <em className="italic">
      {children}
    </em>
  ),

  // Deleted text
  del: ({ children }) => (
    <del className="line-through text-muted-foreground">
      {children}
    </del>
  ),
};
