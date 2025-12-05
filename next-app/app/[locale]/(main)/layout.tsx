'use client';

import React from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { ResponsiveSidebar } from '../../../components/Sidebar/Sidebar';
import { useSidebarState } from '../../../hooks/useSidebarState';

interface MainLayoutProps {
  children: React.ReactNode;
  hotel?: React.ReactNode;
}

export default function MainLayout({ children, hotel }: MainLayoutProps) {
  const [isExpanded, setIsExpanded] = useSidebarState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const marginLeft = isMobile ? '0' : isExpanded ? '260px' : '0';

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'stretch', minHeight: 0 }}>
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'row', minWidth: 0 }}>
          <Box
            sx={{
              flex: 1,
              flexDirection: 'column',
              display: 'flex',
              bgcolor: t => t.palette.background.paper,
              marginLeft,
              position: 'relative',
              maxWidth: '100%',
              transition: 'margin-left 300ms cubic-bezier(0,0,0.2,1) 0ms',
              minHeight: 0,
            }}
          >
            <ResponsiveSidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} />
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0,
                overflow: 'hidden',
                mt: 8,
              }}
            >
              {children}
            </Box>
            {/* Parallel route for hotel overlay */}
            {/* {hotel && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: 1200,
                  bgcolor: 'rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {hotel}
              </Box>
            )} */}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
