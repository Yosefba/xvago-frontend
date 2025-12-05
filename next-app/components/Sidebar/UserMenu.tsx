'use client';

import React, { useState } from 'react';
import { MoreHorizontal, Settings, LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAuth } from '../../contexts/authContext';
import { UserSettingsDialog } from '../Profile/UserSettingsDialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface UserMenuProps {
  /** When true, shows full layout with name; when false, shows just avatar */
  isExpanded?: boolean;
  /** Size variant for different contexts */
  size?: 'small' | 'medium';
  /** Additional styling */
  className?: string;
}

export const UserMenu: React.FC<UserMenuProps> = ({ isExpanded = true, size = 'small', className }) => {
  const t = useTranslations();
  const { user, logout } = useAuth();
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);

  if (!user) return null;

  const handleOpenSettings = () => {
    setSettingsDialogOpen(true);
  };

  const handleLogout = () => {
    logout();
  };

  // Size configurations
  const avatarSizeClass = isExpanded ? 'h-[30px] w-[30px]' : size === 'medium' ? 'h-8 w-8' : 'h-6 w-6';

  const avatarTextSize = isExpanded ? 'text-base' : size === 'medium' ? 'text-sm' : 'text-xs';

  const avatar = (
    <Avatar className={avatarSizeClass}>
      <AvatarFallback className={`bg-primary text-primary-foreground font-semibold cursor-pointer ${avatarTextSize}`}>
        {(user.firstName || user.email || 'U').charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );

  return (
    <>
      <DropdownMenu>
        {isExpanded ? (
          // Expanded view: Full layout with avatar, name, and menu icon
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={`flex items-center gap-3 rounded-lg py-6 hover:bg-accent w-full cursor-pointer ${className}`}
            >
              {avatar}
              <span className="flex-1 text-sm text-left truncate">{user.firstName || user.email}</span>
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
        ) : (
          // Collapsed view: Just icon button with tooltip
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className={`text-muted-foreground ${className}`}>
                    {avatar}
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>{t('sidebar.account')}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        <DropdownMenuContent align="start" className={isExpanded ? 'w-[228px]' : 'w-[200px]'}>
          <DropdownMenuItem onClick={handleOpenSettings}>
            <Settings className="mr-2 h-4 w-4" />
            {t('auth.settings')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            {t('auth.logout')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UserSettingsDialog open={settingsDialogOpen} onClose={() => setSettingsDialogOpen(false)} />
    </>
  );
};
