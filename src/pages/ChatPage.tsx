import React, { useEffect, useState } from 'react';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import DrawerContent, { ResponsiveSidebar } from '../components/Sidebar/Sidebar';
import { ChatView } from '../components/ChatView/ChatView';

const ChatPage: React.FC = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [error, setError] = useState('');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    // Compute margin **directly** on each render
    const marginLeft = isMobile ? '0' : isExpanded ? '240px' : '70px';

    return (
        <Box sx={{ display: 'flex', height: '100vh' }}>
            {/* <TopBar/> */}
            <ResponsiveSidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} />
            {/* {!isMobile && <DrawerContent isExpanded={isExpanded} toggleSidebar={setIsExpanded as any}/>} */}
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: t => t.palette.background.paper,
                    marginLeft,
                    transition: 'margin-left 225ms cubic-bezier(0,0,0.2,1) 0ms',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    overflowY: 'scroll'
                }}
            >

                {error && (
                    <Box
                        sx={{
                            p: 2,
                            bgcolor: 'error.light',
                            color: 'error.contrastText',
                        }}
                    >
                        <Typography variant="body2" aria-live="assertive">
                            {error}
                        </Typography>
                    </Box>
                )}

                <ChatView />
            </Box>
        </Box>
    );
};

export default ChatPage;
