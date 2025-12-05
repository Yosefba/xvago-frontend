'use client';

import React from 'react';
import { TbAlignJustified, TbMessageCirclePlus } from 'react-icons/tb';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useAuth } from '../../contexts/authContext';
import { UserMenu } from './UserMenu';
import { AuthButtons } from './AuthButtons';
import { SearchPreviewWidget } from '../SearchWidget/SearchPreviewWidget';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TopBarProps {
  /** Title to display in the center */
  title?: string;
  /** Handler for sidebar toggle */
  onMenuToggle: () => void;
  /** Handler for new chat action */
  onNewChat?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ title, onMenuToggle, onNewChat }) => {
  const t = useTranslations();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    } else {
      router.push('/');
    }
  };

  return (
    <TooltipProvider>
      <header className="fixed top-0 left-0 right-0 bg-background border-b z-40">
        <div className="flex items-center gap-2 px-2 md:px-0 mx-auto" style={{ minHeight: '68px' }}>
          {/* Left: Logo/Menu toggle */}
          {!isMobile ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onMenuToggle} className="p-0 hover:bg-transparent cursor-pointer">
                  <img src="/assets/Xvago-X.svg" alt="Xvago Logo" className="w-[50px] h-[50px] block" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">{t('sidebar.openMenu')}</TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onMenuToggle} aria-label="open drawer">
                  <TbAlignJustified className="size-5.25" strokeWidth={1.5} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">{t('sidebar.menu')}</TooltipContent>
            </Tooltip>
          )}

          {/* Desktop: Menu & New chat controls */}
          {!isMobile && (
            <div className="flex items-center gap-1 rounded-full border bg-card shadow-sm p-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" onClick={onMenuToggle} className="rounded-full p-0 cursor-pointer h-8 w-8">
                    <TbAlignJustified className="size-5.25" strokeWidth={1.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">{t('sidebar.menu')}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size={'icon'} onClick={handleNewChat} className="rounded-full cursor-pointer h-8 w-8 ">
                    <TbMessageCirclePlus className="size-5.25" strokeWidth={1.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">{t('sidebar.newChat')}</TooltipContent>
              </Tooltip>
            </div>
          )}

          {/* Center: Title or Search Widget */}
          <div className="flex-1 flex justify-center items-center min-w-0 text-center">
            {title ? (
              <h1 className="font-medium text-base truncate overflow-hidden whitespace-nowrap">{title}</h1>
            ) : (
              <div className="w-full flex items-center justify-center py-1">
                <div className="w-full max-w-[800px] px-0">
                  <SearchPreviewWidget size={isMobile ? 'mobile-compact' : 'medium'} />
                </div>
              </div>
            )}
          </div>

          {/* Mobile: New chat button */}
          {isMobile && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleNewChat} className="ml-auto">
                  <TbMessageCirclePlus className="size-5.25" strokeWidth={1.5} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">{t('sidebar.newChat')}</TooltipContent>
            </Tooltip>
          )}

          {/* Desktop: Authentication section */}
          {!isMobile && (
            <>
              {loading ? (
                <div className="ml-auto">
                  <span className="text-sm text-muted-foreground">{t('sidebar.loading')}</span>
                </div>
              ) : user ? (
                <div className="ml-auto mr-1">
                  <UserMenu isExpanded={false} size="medium" />
                </div>
              ) : (
                <AuthButtons variant="topbar" />
              )}
            </>
          )}
        </div>
      </header>
    </TooltipProvider>
  );
};
