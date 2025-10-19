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
                    {/* <TopBar/> */}
                    
                    {/* {!isMobile && <DrawerContent isExpanded={isExpanded} toggleSidebar={setIsExpanded as any}/>} */}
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
                        }}
                    >

                        <ResponsiveSidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} />
                        <ChatView />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default ChatPage;
