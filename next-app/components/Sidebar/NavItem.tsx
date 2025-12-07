import React, { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface NavItemProps {
  /** Icon to display */
  icon: ReactNode;
  /** Label text */
  label: string;
  /** Click handler */
  onClick: () => void;
  /** When true, shows full button; when false, shows icon only */
  isExpanded?: boolean;
  /** Additional Tailwind classes */
  className?: string;
}

export const NavItem: React.FC<NavItemProps> = ({ icon, label, onClick, isExpanded = true, className }) => {
  if (isExpanded) {
    return (
      <Button
        variant="ghost"
        onClick={onClick}
        className={cn(
          'w-full justify-start gap-3 px-3 py-6 text-muted-foreground hover:text-foreground cursor-pointer rounded-xl',
          className,
        )}
      >
        <span className="shrink-0">{icon}</span>
        {label}
      </Button>
    );
  }

  return null;
  // <div className="flex justify-center">
  //   <TooltipProvider>
  //     <Tooltip>
  //       <TooltipTrigger asChild>
  //         <Button variant="ghost" size="icon" onClick={onClick} className={cn('text-muted-foreground hover:text-foreground', className)}>
  //           {icon}
  //         </Button>
  //       </TooltipTrigger>
  //       <TooltipContent side="right">
  //         <p>{label}</p>
  //       </TooltipContent>
  //     </Tooltip>
  //   </TooltipProvider>
  // </div>
};
