'use client';
import React, { useState, useEffect } from 'react';
import { DrawerContent } from './DrawerContent';
import { TopBar } from './TopBar';
import { useChat } from '@/contexts/ChatContext';
import { Drawer, DrawerContent as DrawerContentUI, DrawerTitle } from '@/components/ui/drawer';
import { VisuallyHidden } from '@/components/ui/visually-hidden';

// Re-export DrawerContent as default for backwards compatibility
export { DrawerContent as default };

export const ResponsiveSidebar: React.FC<{
  isExpanded: boolean;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  pageTitle?: string;
}> = ({ isExpanded, setIsExpanded, pageTitle }) => {
  const [isMobile, setIsMobile] = useState(false);

  // Prevent hydration mismatch by checking window size only after mount
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Make chat context optional - only use it if available
  let selectedChat = null;
  try {
    const chatContext = useChat();
    selectedChat = chatContext.selectedChat;
  } catch (e) {
    // No ChatProvider, that's ok
  }

  const toggleSidebar = () => setIsExpanded(prev => !prev);

  return (
    <>
      {/* TopBar */}
      <TopBar title={pageTitle || selectedChat?.title} onMenuToggle={toggleSidebar} />

      {/* Mobile: Drawer (temporary overlay) */}
      {isMobile ? (
        <Drawer open={isExpanded} onOpenChange={setIsExpanded} direction="left">
          <DrawerContentUI className="bg-background text-foreground h-full w-[280px] p-0">
            <VisuallyHidden>
              <DrawerTitle>{pageTitle || selectedChat?.title || 'Sidebar'}</DrawerTitle>
            </VisuallyHidden>
            <DrawerContent
              isExpanded={true}
              toggleSidebar={toggleSidebar}
              onChatSelect={() => setIsExpanded(false)}
              onItemClick={() => setIsExpanded(false)}
            />
          </DrawerContentUI>
        </Drawer>
      ) : (
        /* Desktop: Persistent sidebar */
        <aside
          className={`bg-background text-foreground fixed top-0 left-0 z-40 h-screen border-r transition-all duration-200 ease-in-out ${isExpanded ? 'w-[260px] translate-x-0' : 'w-0 -translate-x-full'} `}
        >
          <DrawerContent isExpanded={isExpanded} toggleSidebar={toggleSidebar} />
        </aside>
      )}
    </>
  );
};
