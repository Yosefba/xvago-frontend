import type { Components } from 'react-markdown'
import { cn } from '@/lib/utils'

const blockSpacing = 'my-2.5 first:mt-0 last:mb-0 sm:my-3'
const headingBase = 'text-foreground font-semibold tracking-[-0.02em] text-pretty'

const isExternalHref = (href?: string) => {
  if (!href) {
    return false
  }

  return /^(?:[a-z]+:)?\/\//i.test(href)
}

export const markdownComponents: Components = {
  p: ({ children }) => {
    return (
      <p
        className={cn(
          blockSpacing,
          'text-foreground text-[0.975rem] leading-7 font-[450] text-pretty'
        )}
      >
        {children}
      </p>
    )
  },

  h1: ({ children }) => (
    <h1
      className={cn(
        headingBase,
        'mt-8 mb-3 text-[1.75rem] leading-tight sm:mt-10 sm:mb-4 sm:text-[1.95rem]'
      )}
    >
      {children}
    </h1>
  ),

  h2: ({ children }) => (
    <h2
      className={cn(
        headingBase,
        'mt-7 mb-3 text-[1.35rem] leading-tight sm:mt-9 sm:mb-4 sm:text-[1.55rem]'
      )}
    >
      {children}
    </h2>
  ),

  h3: ({ children }) => (
    <h3 className={cn(headingBase, 'mt-6 mb-3 text-[1.125rem] leading-snug sm:mt-8 sm:text-xl')}>
      {children}
    </h3>
  ),

  h4: ({ children }) => (
    <h4 className={cn(headingBase, 'mt-5 mb-2.5 text-base leading-snug sm:mt-6 sm:text-[1.05rem]')}>
      {children}
    </h4>
  ),

  h5: ({ children }) => (
    <h5 className={cn(headingBase, 'mt-4 mb-2 text-[0.95rem] leading-snug sm:mt-5 sm:text-base')}>
      {children}
    </h5>
  ),

  h6: ({ children }) => (
    <h6 className="text-muted-foreground mt-4 mb-2 text-sm font-semibold tracking-[0.02em] uppercase sm:mt-5">
      {children}
    </h6>
  ),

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
        className="bg-muted/80 text-foreground rounded-md border border-border/60 px-1.5 py-0.5 font-mono text-[0.85em] font-medium break-words"
        {...props}
      >
        {children}
      </code>
    ) : (
      <div className={cn(blockSpacing, '-mx-2 overflow-hidden sm:mx-0 sm:rounded-xl')}>
        {language && (
          <div className="bg-muted text-muted-foreground border-border/80 border-x border-t px-3 py-2 font-mono text-[0.7rem] font-medium tracking-[0.12em] uppercase sm:px-4">
            {language}
          </div>
        )}
        <pre
          className={cn(
            'bg-muted text-foreground border-border/80 max-w-full overflow-x-auto border p-3 font-mono text-[0.8125rem] leading-6 sm:p-4 sm:text-[0.875rem]',
            language ? 'border-t-0' : 'rounded-xl'
          )}
        >
          <code {...props}>{children}</code>
        </pre>
      </div>
    )
  },

  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1.5 pl-5 marker:text-muted-foreground sm:my-4 sm:pl-6 [&_ul]:mt-1.5 [&_ol]:mt-1.5">
      {children}
    </ul>
  ),

  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-muted-foreground sm:my-4 sm:pl-6 [&_ul]:mt-1.5 [&_ol]:mt-1.5">
      {children}
    </ol>
  ),

  li: ({ children }) => (
    <li className="text-foreground text-[0.975rem] leading-7 [&>p]:my-2 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
      {children}
    </li>
  ),

  a: ({ children, href }) => (
    <a
      href={href}
      target={isExternalHref(href) ? '_blank' : undefined}
      rel={isExternalHref(href) ? 'noopener noreferrer' : undefined}
      className="text-primary font-medium break-words underline decoration-primary/30 underline-offset-[0.2em] transition-colors duration-200 hover:text-primary/80 hover:decoration-current"
    >
      {children}
    </a>
  ),

  blockquote: ({ children }) => (
    <blockquote className="border-border/80 bg-muted/50 text-muted-foreground my-3 rounded-r-lg border-l-[3px] px-4 py-3 text-[0.95rem] leading-7 italic sm:my-4 sm:px-5 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0">
      {children}
    </blockquote>
  ),

  hr: () => <hr className="border-border my-4 border-0 border-t sm:my-6" />,

  table: ({ children }) => (
    <div className="border-border [&::-webkit-scrollbar-thumb]:bg-muted-foreground/30 my-3 w-full touch-pan-x overflow-x-auto rounded-xl border sm:my-4 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
      <table className="w-max min-w-full border-collapse text-left text-[0.825rem] sm:text-sm">
        {children}
      </table>
    </div>
  ),

  thead: ({ children }) => <thead className="bg-muted/80">{children}</thead>,

  tbody: ({ children }) => <tbody>{children}</tbody>,

  tr: ({ children }) => (
    <tr className="hover:bg-muted/40 border-border/70 border-b last:border-b-0">
      {children}
    </tr>
  ),

  th: ({ children }) => (
    <th className="text-foreground border-border/70 px-3 py-2.5 align-top font-semibold whitespace-nowrap sm:px-4 sm:py-3">
      {children}
    </th>
  ),

  td: ({ children }) => (
    <td className="text-foreground px-3 py-2.5 align-top leading-6 sm:px-4 sm:py-3">{children}</td>
  ),

  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="border-border/60 my-3 block h-auto max-w-full rounded-xl border object-cover shadow-sm sm:my-4"
    />
  ),

  strong: ({ children }) => <strong className="text-foreground font-semibold">{children}</strong>,

  em: ({ children }) => <em className="italic">{children}</em>,

  del: ({ children }) => <del className="text-muted-foreground line-through">{children}</del>,
}
