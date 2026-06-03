import React, { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface NavItemProps {
  /** Icon to display */
  icon: ReactNode
  /** Label text */
  label: string
  /** Click handler */
  onClick?: () => void
  /** Optional link target */
  href?: string
  target?: string
  rel?: string
  /** When true, shows full button; when false, shows icon only */
  isExpanded?: boolean
  /** Additional Tailwind classes */
  className?: string
}

export const NavItem: React.FC<NavItemProps> = ({
  icon,
  label,
  onClick,
  href,
  target,
  rel,
  isExpanded = true,
  className,
}) => {
  const content = (
    <>
      <span className="shrink-0">{icon}</span>
      {label}
    </>
  )

  if (isExpanded) {
    if (href) {
      return (
        <Button
          asChild
          variant="ghost"
          className={cn(
            'hover:text-foreground text-foreground w-full cursor-pointer justify-start gap-3 rounded-xl px-3 py-6',
            className
          )}
        >
          <a href={href} target={target} rel={rel} onClick={onClick}>
            {content}
          </a>
        </Button>
      )
    }

    return (
      <Button
        variant="ghost"
        onClick={onClick}
        className={cn(
          'hover:text-foreground text-foreground w-full cursor-pointer justify-start gap-3 rounded-xl px-3 py-6',
          className
        )}
      >
        {content}
      </Button>
    )
  }

  // Collapsed view: Icon-only button with tooltip
  return (
    <div className="flex justify-center">
      <Button
        variant="ghost"
        size="icon"
        onClick={onClick}
        className={cn('text-foreground hover:bg-accent', className)}
      >
        {icon}
      </Button>
    </div>
  )
}
