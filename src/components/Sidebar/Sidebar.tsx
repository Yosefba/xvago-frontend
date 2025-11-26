import React from 'react';
import { Backdrop, Drawer, useMediaQuery, useTheme } from '@mui/material';
import { useChat } from '../../context/ChatContext';
import { DrawerContent } from './DrawerContent';
import { TopBar } from './TopBar';

// Re-export DrawerContent as default for backwards compatibility
export { DrawerContent as default };

export const ResponsiveSidebar: React.FC<{
  isExpanded: boolean;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  pageTitle?: string;
}> = ({ isExpanded, setIsExpanded, pageTitle }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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

      {/* Mobile overlay when drawer open */}
      {isMobile && isExpanded && (
        <Backdrop
          open
          transitionDuration={200}
          sx={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: theme.zIndex.drawer - 1 }}
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Drawer – persistent on desktop, temporary on mobile */}
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={isExpanded}
        onClose={() => setIsExpanded(false)}
        transitionDuration={isMobile ? 200 : 300}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            backgroundColor: t => t.palette.background.default,
            boxSizing: 'border-box',
            border: t => `1px solid divider`,
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            width: { xs: 280, md: 260 },
            borderRadius: 0,
          },
          ...(isMobile && {
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              width: 280,
              borderRadius: 0,
            },
          }),
        }}
      >
        <DrawerContent
          isExpanded={isMobile ? true : isExpanded}
          toggleSidebar={toggleSidebar}
          onChatSelect={isMobile ? () => setIsExpanded(false) : undefined}
          onItemClick={isMobile ? () => setIsExpanded(false) : undefined}
        />
      </Drawer>
    </>
  );
};
