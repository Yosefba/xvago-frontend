'use client';
import React from 'react';
import { DrawerContent } from './DrawerContent';
import { TopBar } from './TopBar';
import { useChat } from '@/contexts/ChatContext';
import { Drawer, DrawerContent as DrawerContentUI } from '@/components/ui/drawer';

// Re-export DrawerContent as default for backwards compatibility
export { DrawerContent as default };

export const ResponsiveSidebar: React.FC<{
  isExpanded: boolean;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  pageTitle?: string;
}> = ({ isExpanded, setIsExpanded, pageTitle }) => {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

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
          <DrawerContentUI className="w-[280px] p-0 h-full">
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
          className={`
            fixed left-0 top-0 h-screen bg-background border-r transition-all duration-200 ease-in-out z-40
            ${isExpanded ? 'w-[260px] translate-x-0' : 'w-0 -translate-x-full'}
          `}
        >
          <DrawerContent isExpanded={isExpanded} toggleSidebar={toggleSidebar} />
        </aside>
      )}
    </>
  );
};
